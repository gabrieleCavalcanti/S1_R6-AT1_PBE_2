import express from "express";
import { EnvVar } from "./config/EnvVar";
import router from "./routes/routes";
import path from 'path';

import { initializeDatabase } from "./database/connection.database";


const app = express();
app.use(express.json());
app.use('/', router);
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));


initializeDatabase().then(() => {
    app.listen(EnvVar.SERVER_PORT, () => {
        console.log(`Servidor rodando em PORT:${EnvVar.SERVER_PORT}`);
    })
}).catch(err => {
    console.error("Erro ao inicializar o banco de dados:", err);
});
