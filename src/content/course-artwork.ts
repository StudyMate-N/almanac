import manifest from "./course-artwork.json";

type CourseArtwork={src:string;figmaNode:string;width:number;height:number;bytes:number;fnv1a:number;concept:string};
export const nursingArtwork: Readonly<Record<string,CourseArtwork>> = manifest;
const otherArtwork: Readonly<Record<string,string>> = {"practical-ai-skills":"/almanac-art/cover-practical-ai-skills.png","editing-and-proofreading":"/almanac-art/cover-editing-proofreading.png"};
/** Exact IDs only. An unmapped future subject receives no unrelated course cover. */
export function courseArtworkFor(id:string):string|undefined{
 return nursingArtwork[id]?.src ?? otherArtwork[id];
}
