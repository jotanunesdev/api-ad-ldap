"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const env_1 = require("./config/env");
const app_1 = require("./app");
const app = new app_1.App();
app.express.listen(env_1.env.PORT, () => {
    console.log(`API rodando na porta ${env_1.env.PORT}`);
});
