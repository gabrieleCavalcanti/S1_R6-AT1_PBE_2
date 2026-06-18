import mysql, { Pool } from 'mysql2/promise';
import { EnvVar } from '../config/EnvVar';

class Database {
    private static instance: Database;
    private pool!: Pool; // ! afirmando que não vou utilizar a variavel antes de inicialisala

    public static getInstance(): Database {
        if (!Database.instance) {
            Database.instance = new Database();
            Database.instance.createPool();
        }
        return Database.instance;
    }

    private createPool(): void {
        this.pool = mysql.createPool({
            host: EnvVar.DB_HOST,
            user: EnvVar.DB_USER,
            password: EnvVar.DB_PASSWORD,
            database: EnvVar.DB_DATABASE,
            port: EnvVar.DB_PORT,
            waitForConnections: true,
            connectionLimit: 100,
            queueLimit: 0,
            ssl: {
                rejectUnauthorized: false   
            }
        });
    }

    public getPool(): Pool {
        return this.pool;
    }
}

export const db = Database.getInstance().getPool();


export async function initializeDatabase() {
    console.log("Inicializando o banco de dados e tabelas...");
    console.log("HOST:", EnvVar.DB_HOST);
    console.log("PORT:", EnvVar.DB_PORT);
    console.log("USER:", EnvVar.DB_USER);
    console.log("DATABASE:", EnvVar.DB_DATABASE);
    try {
        const tempConnection = await mysql.createConnection({
            host: EnvVar.DB_HOST,
            user: EnvVar.DB_USER,
            password: EnvVar.DB_PASSWORD,
            port: EnvVar.DB_PORT,
            ssl: { rejectUnauthorized: false }
        });


        const dbName = EnvVar.DB_DATABASE || 'deploy';


        await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        await tempConnection.query(`USE \`${dbName}\`;`);


        await tempConnection.query(`
            CREATE TABLE IF NOT EXISTS categorias (
                id INT PRIMARY KEY AUTO_INCREMENT,
                nome VARCHAR(30) NOT NULL,
                ativo tinyint(1) DEFAULT '1',
                dataCad datetime DEFAULT CURRENT_TIMESTAMP
            );
        `);


        await tempConnection.query(`
            CREATE TABLE IF NOT EXISTS produtos (
                id INT PRIMARY KEY AUTO_INCREMENT,
                nome varchar(45) NOT NULL,
                dataCad datetime DEFAULT CURRENT_TIMESTAMP,
                img varchar(255) NOT NULL,
                qtd int NOT NULL,
                valor decimal(10,2) NOT NULL,
                idCategoria INT,
                FOREIGN KEY (idCategoria) REFERENCES categorias(id)
            );
        `);


        await tempConnection.query(`
            CREATE TABLE IF NOT EXISTS clientes (
                id INT PRIMARY KEY AUTO_INCREMENT,
                nome varchar(150) NOT NULL,
                cpf varchar(14) DEFAULT NULL,
                email varchar(150) NOT NULL
            );
        `);


        await tempConnection.query(`
            CREATE TABLE IF NOT EXISTS vendedores (
                id INT PRIMARY KEY AUTO_INCREMENT,
                nome varchar(150) NOT NULL,
                email varchar(150) NOT NULL
            );
        `);

        await tempConnection.query(`
            CREATE TABLE IF NOT EXISTS pedidos (
                id INT PRIMARY KEY AUTO_INCREMENT,
                idVendedor int NOT NULL,
                idCliente int NOT NULL,
                dataCad datetime DEFAULT CURRENT_TIMESTAMP,
                valorTotal decimal(10,2) DEFAULT '0.00',
                status varchar(20) DEFAULT 'ANDAMENTO',
                FOREIGN KEY (idVendedor) REFERENCES vendedores(id),
                FOREIGN KEY (idCliente) REFERENCES clientes(id)
            );
        `);

        await tempConnection.query(`
            CREATE TABLE IF NOT EXISTS itenspedido (
                id INT PRIMARY KEY AUTO_INCREMENT,
                idPedido int NOT NULL,
                idProduto int NOT NULL,
                qtd int NOT NULL,
                valorUni decimal(10,2) DEFAULT NULL,
                FOREIGN KEY (idPedido) REFERENCES pedidos(id),
                FOREIGN KEY (idProduto) REFERENCES produtos(id)
            );
        `);


        await tempConnection.end();
        console.log("Banco de dados e tabelas verificados/criados com sucesso.");
    } catch (error) {
        console.error("Erro ao criar o banco ou as tabelas:", error);
        throw error;
    }
}



