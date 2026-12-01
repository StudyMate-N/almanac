type InstitutionMark = {
  file: string;
  width: number;
  height: number;
  source: string;
  approvalReference?: string;
};

// Official source assets for protected visual review. Public use requires a recorded approval.
export const institutionMarks: Record<string, InstitutionMark> = {
  chamberlain: {
    file: "chamberlain.svg", width: 189, height: 32,
    source: "https://www.chamberlain.edu/themes/custom/chm_base_2025/images/blue-logo.svg?v=1",
  },
  rasmussen: {
    file: "rasmussen.png", width: 720, height: 388,
    source: "https://www.rasmussen.edu/images/rasmussenlibraries/logos/pr-logo.png",
  },
  gcu: {
    file: "gcu.png", width: 720, height: 145,
    source: "https://www.gcu.edu/sites/default/files/media/Documents/brand/logos/png/AcademicGCU_267.png",
  },
  wgu: {
    file: "wgu.png", width: 559, height: 132,
    source: "https://www.wgu.edu/content/dam/wgu-65-assets/web-sites/blog-newsroom/blog/images/national/2024/wgu-full-logo-full-color.png",
  },
  herzing: {
    file: "herzing.png", width: 306, height: 77,
    source: "https://www.herzing.edu/themes/hu/assets/img/navbar-logo.png",
  },
  uta: {
    file: "uta.png", width: 634, height: 248,
    source: "https://resources.uta.edu/business/_downloads/Signature-branding_7-12-21.pdf#page=3",
  },
  usi: {
    file: "usi.png", width: 298, height: 92,
    source: "https://www.usi.edu/media/sj5jaunu/usiacad-wdmkstack.png",
  },
  vanderbilt: {
    file: "vanderbilt.png", width: 358, height: 79,
    source: "https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/276/2022/03/19191451/VU_primary_combined.png",
  },
  arizona: {
    file: "arizona.png", width: 720, height: 161,
    source: "https://marcom.arizona.edu/sites/default/files/2023-12/UA_horiz_rgb-CARD2_1.png",
  },
  "johns-hopkins": {
    file: "johns-hopkins.svg", width: 261, height: 49,
    source: "https://brand.jhu.edu/visual-identity/primary-logo/",
  },
  wsu: {
    file: "wsu.png", width: 720, height: 142,
    source: "https://wpcdn.web.wsu.edu/wp-fais/uploads/sites/2870/2024/03/2024_Exterior-Signage-Standards.pdf#page=9",
  },
  walden: {
    file: "walden.svg", width: 391, height: 67,
    source: "https://www.waldenu.edu/",
  },
};
