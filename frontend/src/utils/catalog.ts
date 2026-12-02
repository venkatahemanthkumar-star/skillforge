import { Code2, Globe2, ShieldCheck, Database, Sparkles, BrainCircuit, Cpu, Network } from 'lucide-react';
import type { Category } from '../types';
export const categoryMeta: Record<Category,{icon:typeof Code2;color:string;description:string}> = {
  'Programming':{icon:Code2,color:'#a855f7',description:'Logic, languages, and software craft.'},'Web Development':{icon:Globe2,color:'#22d3ee',description:'Build and understand the modern web.'},'Cybersecurity':{icon:ShieldCheck,color:'#3b82f6',description:'Think defensively. Secure the arena.'},'Database Management':{icon:Database,color:'#f59e0b',description:'Model, query, and optimize your data.'},'General Knowledge':{icon:Sparkles,color:'#facc15',description:'A little bit of everything, mastered.'},'Aptitude and Reasoning':{icon:BrainCircuit,color:'#ec4899',description:'Sharpen the way you solve problems.'},'Operating Systems':{icon:Cpu,color:'#4ade80',description:'Explore the core of every computer.'},'Computer Networks':{icon:Network,color:'#60a5fa',description:'Trace the connections that power it all.'}
};
export const categories = Object.keys(categoryMeta) as Category[];
export const difficulties = ['Easy','Moderate','Difficult'] as const;
