export const api=async(path:string,options:RequestInit={})=>{
  const token=localStorage.getItem('ls_token');
  let res:Response;
  try{
    res=await fetch((import.meta.env.API_BASE_URL || '/api') + path,{...options,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{ }),...(options.headers||{})}});
  }catch{
    throw new Error('Cannot reach the LoanSetu API. Start the backend with `npm run dev` from the main LoanSetu folder, then refresh this page.');
  }
  const raw=await res.text();
  let data:any={};
  try{data=raw?JSON.parse(raw):{}}catch{data={error:raw||'The server returned an unreadable response.'}}
  if(!res.ok)throw new Error(data.error||`Request failed (${res.status}).`);
  return data;
};
export const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n||0);
export const date=(d:string)=>d?new Date(d).toLocaleDateString('en-IN'):'—';
