import React,{useState} from 'react';
import {Cpu,MemoryStick,HardDrive,Server} from 'lucide-react';
import {pricingCatalog} from './pricing/pricingCatalog';
import {calculateEstimateTotals} from './pricing/pricingEngine';
import './quick-vm.css';
// These two legacy flavors are excluded from the quick quote catalog.
const hiddenFlavors = new Set(["S6_4U_12G", "S6_8U_24G"]);
const plans = pricingCatalog.services.ECS.skus
  .filter(p => p.name.startsWith('S6_') && p.ramGb <= 256 && !hiddenFlavors.has(p.name))
  .sort((a,b) => a.prices.monthly - b.prices.monthly);
const drive = pricingCatalog.services.EVS.skus.find(p => p.name.startsWith('SSD ('));
const networkOptions = [
 {serviceId:'EIP-number', sku:pricingCatalog.services['EIP-number'].skus.find(sku=>sku.name==='Active'), label:'Public IP address (EIP)'},
 {serviceId:'ELB-number', sku:pricingCatalog.services['ELB-number'].skus.find(sku=>sku.name==='Shared'), label:'Shared load balancer (ELB)'}
];
const sortedUnique = values => [...new Set(values)].sort((a,b) => a-b);
const cpus = sortedUnique(plans.map(plan => plan.vcpu));
function memoryOptions(cpu){
 return sortedUnique(plans.filter(plan => plan.vcpu === cpu).map(plan => plan.ramGb));
}
const cents = amount => Math.round((amount + Number.EPSILON)*100);
const usd=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
function Slider({label,Icon,options,value,unit,onChange}){
 const index=options.indexOf(value);
 return <div className="q-slider">
  <div className="q-line"><label htmlFor={'range-'+unit}><Icon size={18}/>{label}</label>
  <span className="q-value">{value} {unit==='vCPU' ? 'vCPU' : 'GB'}</span></div>
  {options.length > 1 && <>
  <input id={'range-'+unit} type="range" min={0} max={options.length-1} value={index} aria-valuetext={value+' '+(unit==='vCPU'?unit:'GB')} style={{'--fill':index/(options.length-1)*100+'%'}} onChange={e=>onChange(options[+e.target.value])}/>
    <div className="q-slider-stops" role="group" aria-label={label+' options'}>
      {options.map(size => (
        <button key={size} type="button" aria-label={size+' '+(unit==='vCPU' ? 'vCPU' : 'GB')} aria-pressed={size===value} onClick={()=>onChange(size)}>
          {size}{unit==='RAM' ? ' GB' : ''}
        </button>
      ))}
    </div>
  </>}
 </div>
}
export default function QuickVM(){
 const [cpu,setCpu]=useState(2), [ram,setRam]=useState(4), [capacity,setCapacity]=useState('40');
 const [servers,setServers]=useState("1");
 const serverCount=Number(servers);
 const validServers=Number.isSafeInteger(serverCount) && serverCount>0;
 const [diskCount,setDiskCount]=useState(1);
 const [network,setNetwork]=useState({});
 const selectedNetwork=networkOptions.filter(option=>Number(network[option.serviceId])>0);
 const disk=Number(capacity);
 const validCapacity=Number.isSafeInteger(disk) && disk>0;
 const memory=memoryOptions(cpu);
 function changeCpu(nextCpu){
   const available=memoryOptions(nextCpu);
   setCpu(nextCpu);
   setRam(available.find(size=>size>=ram) ?? available.at(-1));
 }
 const plan=plans.find(p=>p.vcpu===cpu && p.ramGb===ram);
 const totalDisks=diskCount*serverCount;
 const totalCapacity=disk*serverCount;
 const validEstimate=validServers && validCapacity;
 const estimate=calculateEstimateTotals([{serviceId:'ECS',skuId:plan.id,quantity:validServers ? serverCount : 0},{serviceId:'EVS',skuId:drive.id,capacityGb:validEstimate ? totalCapacity : 0,diskCount:totalDisks},
   ...selectedNetwork.map(({serviceId,sku})=>({serviceId,skuId:sku.id,quantity:Number(network[serviceId])}))],'monthly');
 const [computeLine,storageLine,...networkLines]=estimate.lines;
 const networkCents=networkLines.reduce((sum,line)=>sum+cents(line.subtotal),0);
 const computeCents=cents(computeLine.subtotal);
 const managementCents=cents(storageLine.managementFee);
 const diskCents=cents(storageLine.subtotal-storageLine.managementFee);
 return <section className="q-wrap" id="quick-estimate" aria-labelledby="quick-title">
 <header><h2 id="quick-title">Elastic Cloud Server pricing</h2><p>Size your cloud server and see the monthly cost of compute and SSD storage.</p></header>
 <div className="q-grid"><div className="q-controls">
 <div className="q-line q-server-count">
   <label htmlFor="server-count">Number of servers</label>
   <input id="server-count" type="number" inputMode="numeric" min="1" step="1"
     value={servers} onChange={event=>setServers(event.target.value)} aria-invalid={!validServers}
     aria-describedby={validServers ? undefined : 'server-count-help'}/>
 </div>
 {!validServers && <p className="q-note" id="server-count-help">Enter a whole number of servers, starting at 1.</p>}
 <Slider label="CPU" Icon={Cpu} options={cpus} value={cpu} unit="vCPU" onChange={changeCpu}/>
 <Slider label="Memory" Icon={MemoryStick} options={memory} value={ram} unit="RAM" onChange={setRam}/>
 <div className="q-line q-capacity">
   <label htmlFor="ssd-capacity"><HardDrive size={18}/>SSD capacity per server (GB)</label>
   <input id="ssd-capacity" type="number" inputMode="numeric" min="1" step="1"
     value={capacity} onChange={event=>setCapacity(event.target.value)}
     aria-invalid={!validCapacity} aria-describedby="capacity-help"/>
 </div>
 <div className="q-line"><label htmlFor="disk-count">Disks per server</label><input id="disk-count" type="number" min="1" step="1" value={diskCount} onChange={e=>setDiskCount(Math.max(1,Math.floor(Number(e.target.value)) || 1))}/></div>
 <p id="capacity-help" className="q-note">{validCapacity ? "Include your system disk in the total SSD capacity." : "Enter a positive whole number of GB to see your estimate."}</p>
 <fieldset className="q-network"><legend>Networking for all servers</legend>
 {networkOptions.map(({serviceId,sku,label})=><label key={serviceId}>
   <span>{label}<small>{usd(sku.prices.monthly)} each per month</small></span>
   <input aria-label={label+' quantity'} type="number" inputMode="numeric" min="0" step="1"
     value={network[serviceId] ?? 0}
     onChange={event=>{
       const value=event.target.value;
       if(value==='' || (Number.isSafeInteger(Number(value)) && Number(value)>=0))
         setNetwork(current=>({...current,[serviceId]:value}));
     }}
     onBlur={()=>{if(!network[serviceId]) setNetwork(current=>({...current,[serviceId]:0}));}}/>
 </label>)}
 </fieldset>
 </div><aside className="q-quote"><span className="q-top"><Server size={19}/> Monthly estimate</span>
 <div className="q-total"><strong>{validEstimate ? usd((computeCents+diskCents+managementCents+networkCents)/100) : "—"}</strong><small>USD / month</small></div>
 <dl><div><dt>{serverCount>1 ? 'Cloud servers' : 'Cloud server'} <small>{serverCount>1 ? serverCount+' × ' : ''}{plan.vcpu} vCPU · {plan.ramGb} GB RAM</small></dt><dd>{validServers ? usd(computeCents/100) : "—"}</dd></div>
 <div><dt>Disk storage <small>{validEstimate ? totalCapacity.toLocaleString("en-US")+" GB SSD" : "SSD"}</small></dt><dd>{validEstimate ? usd(diskCents/100) : "—"}</dd></div>
 <div><dt>Disk management <small>{validServers ? totalDisks : "—"} {totalDisks===1 ? "disk" : "disks"} × $1.00/month</small></dt><dd>{validEstimate ? usd(managementCents/100) : "—"}</dd></div>
 {networkLines.map((line,index)=><div key={line.serviceId}><dt>{selectedNetwork[index].label}<small>{line.quantity} × {usd(line.unitPrice)}</small></dt><dd>{usd(line.subtotal)}</dd></div>)}</dl>
 <p className="q-exclusions">Excludes tax.</p>
 </aside></div></section>
}
