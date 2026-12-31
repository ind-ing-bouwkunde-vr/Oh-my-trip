// Samen plannen: ieder logt in met een eigen account. Een online reis is een document calendars/{cid} met app:'reis',
// met de gegevens in items/ (id reis~items~abc). De bestaande Firestore-regels laten alleen leden toe.
import {firebaseConfig} from './config.js';
const FB='https://www.gstatic.com/firebasejs/10.12.2/firebase-',V='reis~';
const klok=(p,ms=15000)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n({code:'timeout'}),ms))]);
const FOUT={'auth/invalid-credential':'Mailadres of wachtwoord klopt niet.','auth/wrong-password':'Mailadres of wachtwoord klopt niet.','auth/user-not-found':'Mailadres of wachtwoord klopt niet.','auth/invalid-email':'Dit is geen geldig mailadres.','auth/email-already-in-use':'Dit mailadres heeft al een account. Druk op “Ik heb al een account” en log in.','auth/weak-password':'Kies een wachtwoord van minstens 6 tekens.','auth/network-request-failed':'Geen internet. Probeer het straks opnieuw.','auth/too-many-requests':'Te veel pogingen. Wacht even en probeer opnieuw.','permission-denied':'Dit mag niet met dit account.','timeout':'Dit duurt te lang. Kijk of je internet hebt en probeer opnieuw.'};
const net=async p=>{try{return await klok(p)}catch(e){throw{tekst:FOUT[e?.code]||'Dat lukte niet. Probeer het nog eens.'}}};
const stukken=(l,n=400)=>Array.from({length:Math.ceil(l.length/n)},(_,i)=>l.slice(i*n,i*n+n));

export async function start({wijzig,fout}){
  const [App,A,F]=await klok(Promise.all(['app','auth','firestore'].map(x=>import(FB+x+'.js'))));
  // Eigen naam, zodat uitloggen hier je niet uitlogt bij een andere app op hetzelfde toestel.
  const app=App.initializeApp(firebaseConfig,'reis'),auth=A.initializeAuth(app,{persistence:[A.indexedDBLocalPersistence,A.browserLocalPersistence]});
  const fs=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
  const kal=F.collection(fs,'calendars'),cal=id=>F.doc(fs,'calendars',id),ref=(id,p)=>F.doc(fs,'calendars',id,'items',V+p.replace('/','~'));
  const uid=()=>auth.currentUser?.uid,mail=()=>(auth.currentUser?.email||'').toLowerCase();
  let stop=[],reizen=[],wachters=[];
  function luister(){
    stop.forEach(f=>f());stop=[];reizen=[];
    if(!uid())return wijzig({user:null,reizen:[],uitn:[],vers:false});
    wijzig({user:{mail:mail()}});
    const lijst=s=>s.docs.map(d=>({...d.data(),...(d.data().kort||{}),id:d.id,wacht:d.metadata.hasPendingWrites})).filter(c=>c.app==='reis');
    // Een reis pas tonen als de server weet dat je lid bent, anders weigert hij de gegevens.
    stop.push(F.onSnapshot(F.query(kal,F.where('members','array-contains',uid())),{includeMetadataChanges:true},s=>{reizen=lijst(s).filter(c=>!c.wacht||reizen.some(r=>r.id===c.id));wijzig({reizen,vers:!s.metadata.fromCache});if(!s.metadata.fromCache||reizen.length||!navigator.onLine){wachters.forEach(f=>f());wachters=[]}},()=>fout('Je online reizen konden niet laden.')));
    stop.push(F.onSnapshot(F.query(kal,F.where('invites','array-contains',mail())),s=>wijzig({uitn:lijst(s)}),()=>{}));
  }
  await klok(auth.authStateReady());luister();
  return{
    async login(m,w,nieuw){await net((nieuw?A.createUserWithEmailAndPassword:A.signInWithEmailAndPassword)(auth,m,w));luister()},
    reset:m=>net(A.sendPasswordResetEmail(auth,m)),
    async uit(){await net(A.signOut(auth));luister()},
    baas:id=>reizen.find(r=>r.id===id)?.owner===uid(),
    async wacht(id){if(!reizen.some(r=>r.id===id)&&uid())await klok(new Promise(r=>wachters.push(r)),8000).catch(()=>{});return reizen.some(r=>r.id===id)},
    open(id,geef,weg){
      const s=F.onSnapshot(F.collection(fs,'calendars',id,'items'),q=>{if(q.metadata.fromCache&&q.empty&&navigator.onLine)return;const m={};q.docs.forEach(d=>{if(d.id.startsWith(V))m[d.id.slice(V.length).replace('~','/')]=d.data()});geef(m)},weg);
      // Zonder internet wacht Firestore met antwoorden, maar de wijziging staat al op het toestel. Daarom niet wachten.
      const zacht=p=>{p.catch(()=>fout('Een wijziging is niet bewaard. Open de app opnieuw.'))};
      return{stop:s,async set(p,d){if(d===null)return zacht(F.deleteDoc(ref(id,p)));zacht(F.setDoc(ref(id,p),JSON.parse(JSON.stringify(d))));if(p==='trip/reis')zacht(F.updateDoc(cal(id),{name:d.naam,kort:{naam:d.naam,start:d.start,days:d.days,sfeer:d.sfeer,achter:d.achter||''}}))}}},
    async maak(kort,data){
      const c=F.doc(kal);await net(F.setDoc(c,{name:kort.naam,app:'reis',kort,color:'#C81E2C',owner:uid(),ownerEmail:mail(),members:[uid()],memberEmails:{[uid()]:mail()},invites:[],created:Date.now()}));
      try{for(const s of stukken(Object.entries(data))){const b=F.writeBatch(fs);s.forEach(([p,d])=>b.set(ref(c.id,p),JSON.parse(JSON.stringify(d))));await net(b.commit())}}catch(e){F.deleteDoc(c).catch(()=>{});throw e}
      return c.id},
    nodig:(id,m)=>net(F.updateDoc(cal(id),{invites:F.arrayUnion(m)})),
    intrek:(id,m)=>net(F.updateDoc(cal(id),{invites:F.arrayRemove(m)})),
    meedoen:id=>net(F.updateDoc(cal(id),{members:F.arrayUnion(uid()),invites:F.arrayRemove(mail()),['memberEmails.'+uid()]:mail()})),
    weiger:id=>net(F.updateDoc(cal(id),{invites:F.arrayRemove(mail())})),
    async weg(id,paden){
      if(this.baas(id)){for(const s of stukken(paden)){const b=F.writeBatch(fs);s.forEach(p=>b.delete(ref(id,p)));await net(b.commit())}await net(F.deleteDoc(cal(id)))}
      else await net(F.updateDoc(cal(id),{members:F.arrayRemove(uid()),['memberEmails.'+uid()]:F.deleteField()}))}
  };
}
