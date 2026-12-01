import { ALMANAC_SUPPORT_EMAIL } from "@/lib/almanac-contact";

type LearnerTestimonial = {id:string;quote:string;displayName:string;context:string;consentReference:string;verificationReference:string;approved:boolean};
/** Public consented copy only. Keep private evidence in restricted admin storage, not this source file. */
const testimonials: readonly LearnerTestimonial[] = [];
export function LearnerVoices(){
 const published=testimonials.filter(t=>t.approved&&t.consentReference.trim()&&t.verificationReference.trim()&&t.quote.trim()&&t.displayName.trim());
 return <section className="sch-wrap sch-section sch-voices" aria-labelledby="voices-title"><p className="sch-kicker">The learner experience</p><h2 id="voices-title">Learner voices.</h2>
 {published.length>0?<div className="sch-testimonial-grid">{published.map(t=><figure key={t.id} className="sch-testimonial"><blockquote>{t.quote}</blockquote><figcaption>{t.displayName}<span>{t.context}</span></figcaption></figure>)}</div>:<div className="sch-voices-empty"><p>Published learner testimonials will appear here after review and permission.</p><a href={`mailto:${ALMANAC_SUPPORT_EMAIL}?subject=Almanac%20feedback`}>Share your learning experience <span aria-hidden="true">→</span></a></div>}
 </section>;
}
