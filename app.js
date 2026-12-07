/* Meine Fotobücher – lokale Speicherung im Browser (IndexedDB) */
const DB_NAME = "meine-fotobuecher-db";
const DB_VERSION = 1;
let db, currentAlbumId = null, currentPhotoIndex = 0, toastTimer;

const $ = (id) => document.getElementById(id);
const albumGrid = $("albumGrid");
const albumDialog = $("albumDialog");
const bookDialog = $("bookDialog");
const viewerDialog = $("viewerDialog");

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("albums")) database.createObjectStore("albums", {keyPath:"id"});
      if (!database.objectStoreNames.contains("photos")) {
        const store = database.createObjectStore("photos", {keyPath:"id"});
        store.createIndex("albumId", "albumId", {unique:false});
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function store(name, mode="readonly") { return db.transaction(name, mode).objectStore(name); }
function getAll(name) { return new Promise((resolve,reject)=>{const r=store(name).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);}); }
function getOne(name,id) { return new Promise((resolve,reject)=>{const r=store(name).get(id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);}); }
function put(name,value) { return new Promise((resolve,reject)=>{const r=store(name,"readwrite").put(value);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);}); }
function remove(name,id) { return new Promise((resolve,reject)=>{const r=store(name,"readwrite").delete(id);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);}); }
function allPhotos(albumId) {
  return new Promise((resolve,reject)=>{const r=store("photos").index("albumId").getAll(albumId);r.onsuccess=()=>resolve(r.result.sort((a,b)=>a.created-b.created));r.onerror=()=>reject(r.error);});
}
function uid(){return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;}
function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
function photoURL(photo){return URL.createObjectURL(photo.blob);}

async function renderAlbums(){
  const albums=await getAll("albums");
  albums.sort((a,b)=>b.created-a.created);
  $("albumCount").textContent=`${albums.length} ${albums.length===1?"Fotobuch":"Fotobücher"}`;
  $("emptyState").hidden=albums.length>0;
  albumGrid.innerHTML="";
  for(const album of albums){
    const photos=await allPhotos(album.id);
    const card=document.createElement("button");card.className="album-card";
    const cover=document.createElement("div");cover.className="album-cover";
    if(photos.length){const img=document.createElement("img");img.src=photoURL(photos[0]);img.alt="Titelbild";cover.append(img);}
    else {const placeholder=document.createElement("span");placeholder.className="cover-placeholder";placeholder.textContent="▧";cover.append(placeholder);}
    const meta=document.createElement("div");meta.className="album-meta";
    const title=document.createElement("h3");title.textContent=album.name;
    const count=document.createElement("p");count.textContent=`${photos.length} ${photos.length===1?"Foto":"Fotos"}`;
    meta.append(title,count);card.append(cover,meta);card.addEventListener("click",()=>openBook(album.id));albumGrid.append(card);
  }
}
function openCreateDialog(){$("albumName").value="";albumDialog.showModal();setTimeout(()=>$("albumName").focus(),50);}
async function createAlbum(event){
  event.preventDefault();
  const name=$("albumName").value.trim();if(!name)return;
  await put("albums",{id:uid(),name,created:Date.now()});
  albumDialog.close();await renderAlbums();showToast("Fotobuch wurde erstellt.");
}
async function openBook(id){
  currentAlbumId=id;const album=await getOne("albums",id);if(!album)return;
  $("bookTitle").textContent=album.name;await renderPhotos();bookDialog.showModal();
}
async function renderPhotos(){
  const photos=await allPhotos(currentAlbumId);const grid=$("photoGrid");grid.innerHTML="";
  $("bookEmpty").hidden=photos.length>0;
  for(const photo of photos){
    const tile=document.createElement("button");tile.className="photo-tile";
    const img=document.createElement("img");img.src=photoURL(photo);img.alt=photo.caption||"Foto";
    tile.append(img);tile.addEventListener("click",()=>openViewer(photo.id));grid.append(tile);
  }
}
async function addFiles(fileList){
  const files=Array.from(fileList||[]).filter(f=>f.type.startsWith("image/"));
  if(!files.length)return;
  for(const file of files){
    // Re-encode to JPEG where possible to reduce storage size and normalize orientation.
    const blob=await normalizeImage(file);
    await put("photos",{id:uid(),albumId:currentAlbumId,blob,caption:"",created:Date.now()});
  }
  $("photoPicker").value="";$("cameraPicker").value="";
  await renderPhotos();await renderAlbums();showToast(`${files.length} ${files.length===1?"Foto hinzugefügt":"Fotos hinzugefügt"}.`);
}
function normalizeImage(file){
  return new Promise(resolve=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{
      const max=2400,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement("canvas");canvas.width=Math.round(img.naturalWidth*scale);canvas.height=Math.round(img.naturalHeight*scale);
      const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,canvas.width,canvas.height);
      canvas.toBlob(blob=>{URL.revokeObjectURL(url);resolve(blob||file)},"image/jpeg",.88);
    };
    img.onerror=()=>{URL.revokeObjectURL(url);resolve(file)};img.src=url;
  });
}
async function openViewer(photoId){
  const photos=await allPhotos(currentAlbumId);currentPhotoIndex=photos.findIndex(p=>p.id===photoId);await showViewerPhoto();viewerDialog.showModal();
}
async function showViewerPhoto(){
  const photos=await allPhotos(currentAlbumId);if(!photos.length){viewerDialog.close();return;}
  currentPhotoIndex=(currentPhotoIndex+photos.length)%photos.length;const photo=photos[currentPhotoIndex];
  $("largePhoto").src=photoURL(photo);$("photoPosition").textContent=`${currentPhotoIndex+1} / ${photos.length}`;$("photoCaption").value=photo.caption||"";
}
async function stepPhoto(direction){const photos=await allPhotos(currentAlbumId);if(!photos.length)return;currentPhotoIndex=(currentPhotoIndex+direction+photos.length)%photos.length;await showViewerPhoto();}
async function saveCaption(){
  const photos=await allPhotos(currentAlbumId),photo=photos[currentPhotoIndex];if(!photo)return;
  photo.caption=$("photoCaption").value.trim();await put("photos",photo);showToast("Beschreibung gespeichert.");
}
async function deleteCurrentPhoto(){
  const photos=await allPhotos(currentAlbumId),photo=photos[currentPhotoIndex];if(!photo)return;
  if(!confirm("Dieses Foto wirklich löschen?"))return;
  await remove("photos",photo.id);const remaining=await allPhotos(currentAlbumId);
  if(!remaining.length){viewerDialog.close();}else{currentPhotoIndex=Math.min(currentPhotoIndex,remaining.length-1);await showViewerPhoto();}
  await renderPhotos();await renderAlbums();showToast("Foto gelöscht.");
}
async function albumMenu(){
  const album=await getOne("albums",currentAlbumId);if(!album)return;
  const action=prompt(`Fotobuch „${album.name}“\n\nGib „umbenennen“ oder „löschen“ ein:`);
  if(!action)return;
  if(action.toLowerCase()==="umbenennen"){
    const name=prompt("Neuer Name:",album.name);if(name&&name.trim()){album.name=name.trim();await put("albums",album);$("bookTitle").textContent=album.name;await renderAlbums();showToast("Fotobuch umbenannt.");}
  }else if(action.toLowerCase()==="löschen"){
    if(!confirm(`Fotobuch „${album.name}“ und alle enthaltenen Fotos löschen?`))return;
    const photos=await allPhotos(currentAlbumId);for(const p of photos)await remove("photos",p.id);
    await remove("albums",album.id);bookDialog.close();await renderAlbums();showToast("Fotobuch gelöscht.");
  }
}

$("newAlbumTop").addEventListener("click",openCreateDialog);
$("createFirst").addEventListener("click",openCreateDialog);
$("albumForm").addEventListener("submit",createAlbum);
$("backToBooks").addEventListener("click",()=>{bookDialog.close();renderAlbums();});
$("bookMenu").addEventListener("click",albumMenu);
$("photoPicker").addEventListener("change",e=>addFiles(e.target.files));
$("cameraPicker").addEventListener("change",e=>addFiles(e.target.files));
$("closeViewer").addEventListener("click",()=>viewerDialog.close());
$("previousPhoto").addEventListener("click",()=>stepPhoto(-1));
$("nextPhoto").addEventListener("click",()=>stepPhoto(1));
$("deletePhoto").addEventListener("click",deleteCurrentPhoto);
$("saveCaption").addEventListener("click",saveCaption);
document.addEventListener("keydown",e=>{if(viewerDialog.open){if(e.key==="ArrowLeft")stepPhoto(-1);if(e.key==="ArrowRight")stepPhoto(1);}});
window.addEventListener("pagehide",()=>{document.querySelectorAll("img").forEach(img=>{if(img.src.startsWith("blob:"))URL.revokeObjectURL(img.src);});});

(async()=>{
  try{db=await openDB();await renderAlbums();}
  catch(error){console.error(error);alert("Der lokale Fotospeicher konnte nicht geöffnet werden. Bitte öffne die App in einem aktuellen Safari- oder Chrome-Browser.");}
  if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(console.warn);
})();
