-- TABLA DE USUARIOS
CREATE TABLE usuarios (
 id SERIAL PRIMARY KEY,
 nombre TEXT NOT NULL,
 email TEXT UNIQUE NOT NULL,
 password TEXT NOT NULL,
 rol TEXT CHECK (rol IN ('admin','usuario')) DEFAULT 'usuario',
 created_at TIMESTAMP DEFAULT NOW()
);


-- TABLA DE RESIDUOS
CREATE TABLE residuos (
 id SERIAL PRIMARY KEY,
 servicio TEXT NOT NULL,
 tipo TEXT NOT NULL,
 peso DECIMAL(10,2) NOT NULL,
 fecha DATE DEFAULT CURRENT_DATE,
 created_at TIMESTAMP DEFAULT NOW()
);


-- TABLA DE PESAJE DE ROPA
CREATE TABLE pesaje_ropa (
 id SERIAL PRIMARY KEY,
servicio TEXT NOT NULL,
 peso DECIMAL(10,2) NOT NULL,
 fecha DATE DEFAULT CURRENT_DATE,
 created_at TIMESTAMP DEFAULT NOW()
);


-- TABLA DE MEDICIONES PH Y CLORO
CREATE TABLE mediciones_ph_cloro (
 id SERIAL PRIMARY KEY,
 Piso TEXT NOT NULL,
 ph DECIMAL(4,2) NOT NULL,
 cloro DECIMAL(4,2) NOT NULL,
 fecha DATE DEFAULT CURRENT_DATE,
 created_at TIMESTAMP DEFAULT NOW()
);


-- TABLA DE ACTIVIDAD RECIENTE
CREATE TABLE actividad (
 id SERIAL PRIMARY KEY,
 descripcion TEXT,
 usuario TEXT,
 fecha TIMESTAMP DEFAULT NOW()
);


CREATE TABLE recordatorios (
 id SERIAL PRIMARY KEY,
 titulo TEXT NOT NULL,
 descripcion TEXT,
 fecha DATE NOT NULL,
 hora TIME,
 estado TEXT DEFAULT 'pendiente',
 created_at TIMESTAMP DEFAULT NOW()
);
