const links=[
 {name:'X',href:'https://x.com/official_pam8',mark:'x'},
 {name:'Instagram',href:'https://www.instagram.com/_official_pam/',mark:'instagram'},
 {name:'LinkedIn',href:'https://www.linkedin.com/in/emmanueljohn8/',mark:'linkedin'},
 {name:'Reddit',href:'https://www.reddit.com/u/Big_Technician_6023/s/qQpfYjUSjd',mark:'reddit'},
 {name:'GitHub',href:'https://github.com/official-pam',mark:'github'}
] as const;

function BrandMark({kind}:{kind:(typeof links)[number]['mark']}){
 if(kind==='x')return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 1.2h3.7l-8.1 9.2L24 22.9h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L.6 1.2h7.6l5.2 6.9 5.5-6.9Zm-1.3 19.5h2L6.4 3.2H4.2l13.4 17.5Z"/></svg>;
 if(kind==='instagram')return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle className="brand-dot" cx="17.6" cy="6.7" r="1"/></svg>;
 if(kind==='linkedin')return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.96H4.98V9.48h2.95v9.48ZM6.46 8.18a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.5 10.78h-2.94v-4.61c0-1.1-.02-2.51-1.53-2.51-1.53 0-1.76 1.2-1.76 2.43v4.69H9.79V9.48h2.82v1.3h.04c.39-.74 1.35-1.52 2.78-1.52 2.98 0 3.53 1.96 3.53 4.51v5.19Z"/></svg>;
 if(kind==='reddit')return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.1c1.15 0 2.08.93 2.08 2.08 0 .23-.04.45-.11.65 1.57.19 3.03.7 4.26 1.43a2.02 2.02 0 1 1 1.05 1.35 7.05 7.05 0 0 1 .91 3.45c0 3.38-3.67 6.12-8.19 6.12S3.81 15.44 3.81 12.06c0-1.26.43-2.43 1.18-3.42a2.02 2.02 0 1 1 1.09-1.4 10.1 10.1 0 0 1 4.33-1.42 2.08 2.08 0 0 1 1.59-2.72Zm-3.13 8.54a1.08 1.08 0 1 0 0-2.16 1.08 1.08 0 0 0 0 2.16Zm6.26 0a1.08 1.08 0 1 0 0-2.16 1.08 1.08 0 0 0 0 2.16Zm-6.42 2.1a.7.7 0 0 0-1.1.86c.9 1.15 2.44 1.75 4.39 1.75s3.49-.6 4.39-1.75a.7.7 0 0 0-1.1-.86c-.62.79-1.76 1.21-3.29 1.21s-2.67-.42-3.29-1.21Z"/></svg>;
 return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.31-3.76-1.31-.51-1.3-1.24-1.65-1.24-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.71 2.62 1.22 3.26.93.1-.72.39-1.22.71-1.5-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.06 1.15a10.6 10.6 0 0 1 5.57 0c2.12-1.45 3.06-1.15 3.06-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.61 5.24-5.1 5.51.4.35.76 1.02.76 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>;
}

export default function SocialLinks(){
 return <nav className="social-links" aria-label="Social media">
  {links.map(link=><a key={link.name} className={'social-link social-'+link.mark} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${link.name} profile`}><BrandMark kind={link.mark}/><span>{link.name}</span><i aria-hidden="true">↗</i></a>)}
 </nav>
}
