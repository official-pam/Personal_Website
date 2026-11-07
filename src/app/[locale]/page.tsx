import { notFound } from 'next/navigation';
import Experience from '../../components/Experience';
export function generateStaticParams(){return [{locale:'en'},{locale:'de'}]}
export default async function LocalizedHome({params}:{params:Promise<{locale:string}>}){const {locale}=await params;if(locale!=='en'&&locale!=='de')notFound();return <Experience locale={locale}/>}
