import { env } from "./config/env";
import { App } from "./app";

const app = new App();

app.express.listen(env.PORT, () => {
  console.log(`API rodando na porta ${env.PORT}`);
});