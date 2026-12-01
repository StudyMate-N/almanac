/** Only locally stored official marks with documented usage clearance may render.
 * Source link alone is not authorization; no simulated wordmarks or remote hotlinks.
 */
type InstitutionMark = { source: string; permission:"pending"|"approved"; localAsset?:string; approvalReference?:string };
export const institutionMarks: Record<string, InstitutionMark> = {
 chamberlain:{source:"https://www.chamberlain.edu/terms-of-use",permission:"pending"},
 rasmussen:{source:"https://www.rasmussen.edu/terms-of-service/",permission:"pending"},
 gcu:{source:"https://www.gcu.edu/about/media-and-branding/brand-standards",permission:"pending"},
 wgu:{source:"https://www.wgu.edu/terms-of-use.html",permission:"pending"},
 herzing:{source:"https://www.herzing.edu/terms-use",permission:"pending"},
 uta:{source:"https://www.uta.edu/administration/mme/brand-standards/branded-resources/cobranding-sponsorship",permission:"pending"},
 usi:{source:"https://www.usi.edu/",permission:"pending"},
 vanderbilt:{source:"https://brand.vanderbilt.edu/",permission:"pending"},
 arizona:{source:"https://marcom.arizona.edu/brand-guidelines/logos",permission:"pending"},
 "johns-hopkins":{source:"https://brand.jhu.edu/visual-identity/cobranding/",permission:"pending"},
 wsu:{source:"https://wsu.edu/",permission:"pending"},
 walden:{source:"https://www.waldenu.edu/",permission:"pending"},
};
