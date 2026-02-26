import dotenv from "dotenv";
dotenv.config();

import app from "./app.ts";

const port = Number(process.env.PORT) || 5001;

app.listen(port, () => {
  console.log(`✅ Backend running on http://localhost:${port}`);
  console.log(`   Data dir: ${process.env.DATA_DIR || "./src/data"}`);
});
