import { app } from "./server.js";

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`API is only in port: ${PORT}`);
});
