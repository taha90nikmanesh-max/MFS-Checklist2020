import fs from "node:fs";

const file="index.html";
let html=fs.readFileSync(file,"utf8");
const tag='<script src="cockpit-locations.js"></script>';
if(!html.includes(tag)){
  html=html.replace('<script src="i18n.js"></script>',tag+'<script src="i18n.js"></script>');
  fs.writeFileSync(file,html);
  console.log("Injected cockpit-locations.js into index.html");
}else{
  console.log("cockpit-locations.js already present");
}
