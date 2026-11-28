// Use the existing browser slots for small careers and IndexedDB when they reach quota.
const LARGE_SAVE_KEY = SAVE_KEY+"_INDEXED";
let largeSaveMode = false;
let storageTransition = false;
let saveDatabase;
let saveQueue = Promise.resolve();

function openSaveDatabase() {
 if(!saveDatabase){
   saveDatabase=new Promise((resolve,reject)=>{
     const request=indexedDB.open("agent-empire-careers",1);
     request.onupgradeneeded=()=>request.result.createObjectStore("careers");
     request.onsuccess=()=>resolve(request.result);
     request.onerror=()=>reject(request.error);
   }).catch(error=>{saveDatabase=null;throw error});
 }
 return saveDatabase;
}

async function readLargeCareer() {
 const database=await openSaveDatabase();
 return new Promise((resolve,reject)=>{
   const request=database.transaction("careers").objectStore("careers").get("current");
   request.onsuccess=()=>resolve(request.result||null);
   request.onerror=()=>reject(request.error);
 });
}

function writeLargeCareer(primary, reset=false) {
 const write=async ()=>{
   const database=await openSaveDatabase();
   await new Promise((resolve,reject)=>{
     const transaction=database.transaction("careers","readwrite");
     const store=transaction.objectStore("careers");
     const request=store.get("current");
     request.onsuccess=()=>{
       const backup=lastSavedRaw||request.result?.backup||localStorage.getItem(BACKUP_KEY);
       store.put({primary,backup},"current");
     };
     transaction.oncomplete=resolve;
     transaction.onabort=()=>reject(transaction.error||Error("Save transaction aborted"));
   });
   try{
     localStorage.setItem(LARGE_SAVE_KEY,"1");
   }catch(error){
     if(error.name!=="QuotaExceededError")throw error;
     // The previous career is already in the database at this point.
     localStorage.removeItem(BACKUP_KEY);
     localStorage.setItem(LARGE_SAVE_KEY,"1");
   }
   lastSavedRaw=reset?null:primary;
 };
 const result=saveQueue.then(write);
 saveQueue=result.catch(()=>{});
 return result;
}

function startWithSavedCareer() {
 try{
   largeSaveMode=localStorage.getItem(LARGE_SAVE_KEY)==="1";
   if(localStorage.getItem(LARGE_SAVE_KEY)===null)localStorage.setItem(LARGE_SAVE_KEY,"0");
 }catch(error){
   // The standard startup can still try any existing readable save.
 }
 if(!largeSaveMode){setup();return}
 storageTransition=true;
 readLargeCareer().then(slots=>setup(slots)).catch(()=>{
   setup();
   toast("Büyük kayıt açılamadı. Tarayıcıdaki son okunabilir kayıt denendi.");
 }).finally(()=>{storageTransition=false});
}
