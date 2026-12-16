import {auth,db} from './firebase';
import {collection,doc,addDoc,setDoc,getDoc,getDocs,query,where,serverTimestamp,runTransaction} from 'firebase/firestore';

// Enable only after the separate Firestore rules have been reviewed and installed.
export const collaborationEnabled=process.env.REACT_APP_ACADEMY_COLLABORATION==='true';
const session=()=>{if(!collaborationEnabled)throw Error('Cloud collaboration is not configured.');const u=auth.currentUser;if(!u)throw Error('Sign in first.');return u;};
const rows=snap=>snap.docs.map(d=>({...d.data(),id:d.id}));
const trim=(v,max)=>String(v||'').trim().slice(0,max);
export async function instructorAccess(){const u=session();const token=await u.getIdTokenResult(true);return token.claims.academyInstructor===true;}
export async function submitCapstone({level,title,paper}){
 const u=session();if(!['associate','diploma'].includes(level))throw Error('Select a program.');
 title=trim(title,150);paper=trim(paper,60000);
 if(!title||paper.split(/\s+/).length<2500)throw Error('A title and at least 2,500 words are required.');
 const ref=await addDoc(collection(db,'academyCapstones'),{studentUid:u.uid,level,title,paper,submittedAt:serverTimestamp(),status:'pending'});
 return ref.id;
}
export async function loadCapstones(instructor=false){
 const u=session();if(instructor&&!await instructorAccess())throw Error('Instructor claim required.');
 return rows(await getDocs(instructor?collection(db,'academyCapstones'):query(collection(db,'academyCapstones'),where('studentUid','==',u.uid))));
}
export async function gradeCapstone(id,{score,feedback,courseworkVerified}){
 const u=session();if(!await instructorAccess())throw Error('Instructor claim required.');
 if(!Number.isInteger(score)||score<0||score>100||!trim(feedback,4000))throw Error('Enter a grade and feedback.');
 const ref=doc(db,'academyCapstones',id);
 await runTransaction(db,async tx=>{
 const snap=await tx.get(ref);if(!snap.exists()||snap.data().status!=='pending')throw Error('Submission is no longer pending.');
 const data=snap.data(),passed=score>=(data.level==='associate'?70:75);
 // A passing paper is not a credential. Instructor must independently verify coursework.
 tx.update(ref,{score,feedback:trim(feedback,4000),courseworkVerified:courseworkVerified===true,reviewerUid:u.uid,reviewedAt:serverTimestamp(),status:passed?'passed':'revision'});
 });
}
export async function issueCertificate(id){
 const u=session();if(!await instructorAccess())throw Error('Instructor claim required.');
 await runTransaction(db,async tx=>{
 const submission=doc(db,'academyCapstones',id),certificate=doc(db,'academyCertificates',id);
 const [s,c]=await Promise.all([tx.get(submission),tx.get(certificate)]);
 if(c.exists())throw Error('A certificate already exists.');
 const d=s.data();if(!d||d.status!=='passed'||d.courseworkVerified!==true)throw Error('Verified coursework and a passing capstone are required.');
 tx.set(certificate,{studentUid:d.studentUid,level:d.level,submissionId:id,issuerUid:u.uid,issuedAt:serverTimestamp(),credentialType:'non-accredited completion'});
 });
}
export async function loadCertificates(){const u=session();return rows(await getDocs(query(collection(db,'academyCertificates'),where('studentUid','==',u.uid))));}
export async function createClassroom(title){
 const u=session();title=trim(title,120);if(!title)throw Error('Enter a classroom name.');
 return (await addDoc(collection(db,'academyClassrooms'),{ownerUid:u.uid,title,createdAt:serverTimestamp()})).id;
}
export async function openClassroom(id){
 session();id=trim(id,100);if(!/^[A-Za-z0-9_-]+$/.test(id))throw Error('Invalid classroom ID.');
 const ref=doc(db,'academyClassrooms',id),s=await getDoc(ref);if(!s.exists())throw Error('Classroom unavailable.');
 return {...s.data(),id:s.id};
}
export async function inviteMember(id,memberUid){
 const u=session();memberUid=trim(memberUid,128);if(!/^[A-Za-z0-9_-]+$/.test(memberUid)||memberUid===u.uid)throw Error('Enter the member’s account ID.');
 await setDoc(doc(db,'academyClassrooms',id,'members',memberUid),{uid:memberUid,addedAt:serverTimestamp()});
}
export async function listOwnedClassrooms(){const u=session();return rows(await getDocs(query(collection(db,'academyClassrooms'),where('ownerUid','==',u.uid))));}
export async function addAssignment(id,{title,body,due}){
 session();title=trim(title,120);body=trim(body,12000);due=trim(due,10);if(!title||!body)throw Error('Enter a title and instructions.');
 await addDoc(collection(db,'academyClassrooms',id,'assignments'),{title,body,due,createdAt:serverTimestamp()});
}
export async function loadAssignments(id){session();return rows(await getDocs(collection(db,'academyClassrooms',id,'assignments')));}
export async function submitAssignment(id,assignmentId,body){
 const u=session();body=trim(body,12000);if(!body)throw Error('Enter a response.');
 await setDoc(doc(db,'academyClassrooms',id,'assignments',assignmentId,'responses',u.uid),{studentUid:u.uid,body,submittedAt:serverTimestamp()});
}
export async function loadResponses(id,assignmentId){session();return rows(await getDocs(collection(db,'academyClassrooms',id,'assignments',assignmentId,'responses')));}
