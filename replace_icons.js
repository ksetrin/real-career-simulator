const fs = require('fs');
let content = fs.readFileSync('src/data/helpContent.tsx', 'utf8');

content = `import { Icons } from '../shared/ui/Icons';\n` + content;

const replacements = {
  "'⚔️'": "<Icons.Sword />",
  "'🏆'": "<Icons.Check />",
  "'⚡'": "<Icons.Spinner />",
  "'⚠️'": "<Icons.Warning />",
  "'📁'": "<Icons.Archive />",
  "'🛠️'": "<Icons.Tool />",
  "'🏠'": "<Icons.Studio />",
  "'🔥'": "<Icons.Brain />",
  "'🏢'": "<Icons.Career />",
  "'📜'": "<Icons.Archive />",
  "'📊'": "<Icons.Mainframe />",
  "'🕸️'": "<Icons.Web />",
  "'🧠'": "<Icons.Brain />",
  "'📚'": "<Icons.Archive />",
  "'🌸'": "<Icons.Snowflake />",
  "'📈'": "<Icons.Gear />",
  "'🛡️'": "<Icons.Shield />",
  "'🎟️'": "<Icons.Ticket />",
  "'💡'": "<Icons.Brain />"
};

for (const [emoji, icon] of Object.entries(replacements)) {
  content = content.replaceAll(emoji, icon);
}
content = content.replace("🎟️", "");

fs.writeFileSync('src/data/helpContent.tsx', content);

let pathsContent = fs.readFileSync('src/features/learning-paths/data/paths.tsx', 'utf8');
pathsContent = `import { Icons } from '../../../shared/ui/Icons';\n` + pathsContent;
pathsContent = pathsContent.replaceAll("'🖥️'", "<Icons.Mainframe />");
pathsContent = pathsContent.replaceAll("'🏗️'", "<Icons.Career />");
fs.writeFileSync('src/features/learning-paths/data/paths.tsx', pathsContent);

console.log("Replaced emojis in helpContent.tsx and paths.tsx");
