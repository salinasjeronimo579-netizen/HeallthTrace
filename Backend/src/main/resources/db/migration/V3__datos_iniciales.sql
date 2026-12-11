-- V3: datos iniciales (página 07): catálogos, 1 administrador, 2 médicos, 3 pacientes y 1 farmacia con 2 empleados.
-- Contraseñas (hash bcrypt): Admin1234, Medico1234, Paciente1234, Farmacia1234. Solo para desarrollo y pruebas.
-- ON CONFLICT DO NOTHING: si un dato ya existe (por ejemplo, creado a mano), no falla ni lo duplica.

-- ===== Catálogos =====
INSERT INTO tipos_documento (codigo, nombre) VALUES
    ('CC', 'Cédula de ciudadanía'),
    ('TI', 'Tarjeta de identidad'),
    ('CE', 'Cédula de extranjería'),
    ('PA', 'Pasaporte')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO especialidades (nombre) VALUES
    ('Medicina general'),
    ('Pediatría'),
    ('Medicina interna'),
    ('Cardiología'),
    ('Dermatología')
ON CONFLICT (nombre) DO NOTHING;

-- medicamentos no tiene UNIQUE: se inserta solo si no existe ya con ese nombre y concentración
INSERT INTO medicamentos (nombre, concentracion, presentacion)
SELECT v.nombre, v.concentracion, v.presentacion
FROM (VALUES
    ('Acetaminofén', '500 mg', 'tableta'),
    ('Ibuprofeno', '400 mg', 'tableta'),
    ('Amoxicilina', '500 mg', 'cápsula'),
    ('Omeprazol', '20 mg', 'cápsula'),
    ('Loratadina', '10 mg', 'tableta'),
    ('Losartán', '50 mg', 'tableta'),
    ('Metformina', '850 mg', 'tableta'),
    ('Salbutamol', '100 mcg', 'inhalador'),
    ('Azitromicina', '500 mg', 'tableta'),
    ('Dipirona', '500 mg', 'tableta')
) AS v (nombre, concentracion, presentacion)
WHERE NOT EXISTS (
    SELECT 1 FROM medicamentos m WHERE m.nombre = v.nombre AND m.concentracion = v.concentracion
);

INSERT INTO farmacias (id, nombre, nit) VALUES
    (gen_random_uuid(), 'Farmacia Central', '900123456-1')
ON CONFLICT (nit) DO NOTHING;

-- ===== Usuarios =====
INSERT INTO usuarios (id, nombre, email, password_hash, rol) VALUES
    (gen_random_uuid(), 'Administrador', 'admin@healthtrace.com', '$2a$10$9h5chbicl4kd2er8WhquGuwGzd0TsCr4luwbxJCZvzEj8NHX1lmgu', 'admin'),
    (gen_random_uuid(), 'Carlos Gómez', 'medico@healthtrace.com', '$2a$10$zvQbQ7HFgjNIs.oyLHelwui4IHod4cW2vCM6kLhg4/hKQsA3RtzYm', 'medico'),
    (gen_random_uuid(), 'Laura Martínez', 'medico2@healthtrace.com', '$2a$10$zvQbQ7HFgjNIs.oyLHelwui4IHod4cW2vCM6kLhg4/hKQsA3RtzYm', 'medico'),
    (gen_random_uuid(), 'Ana Pérez', 'paciente@healthtrace.com', '$2a$10$GPTzH5AIW7vblYXgHfKTROsUL8swvnbLVw4nPTy9lWayYjW0fqx9u', 'paciente'),
    (gen_random_uuid(), 'Juan Rodríguez', 'paciente2@healthtrace.com', '$2a$10$GPTzH5AIW7vblYXgHfKTROsUL8swvnbLVw4nPTy9lWayYjW0fqx9u', 'paciente'),
    (gen_random_uuid(), 'María López', 'paciente3@healthtrace.com', '$2a$10$GPTzH5AIW7vblYXgHfKTROsUL8swvnbLVw4nPTy9lWayYjW0fqx9u', 'paciente'),
    (gen_random_uuid(), 'Pedro Ramírez', 'farmacia@healthtrace.com', '$2a$10$s/Pve5XhQ6zyTCkpn6i07u3QrVp3jbIFMQ3yMHvfgPrLBH6uJ1u1u', 'farmacia'),
    (gen_random_uuid(), 'Sofía Torres', 'farmacia2@healthtrace.com', '$2a$10$s/Pve5XhQ6zyTCkpn6i07u3QrVp3jbIFMQ3yMHvfgPrLBH6uJ1u1u', 'farmacia')
ON CONFLICT (email) DO NOTHING;

-- ===== Perfiles (se enlazan por correo) =====
INSERT INTO medicos (usuario_id, registro_medico, especialidad_id)
SELECT u.id, v.registro, e.id
FROM (VALUES
    ('medico@healthtrace.com', 'RM-1001', 'Medicina general'),
    ('medico2@healthtrace.com', 'RM-1002', 'Pediatría')
) AS v (email, registro, especialidad)
JOIN usuarios u ON u.email = v.email
JOIN especialidades e ON e.nombre = v.especialidad
ON CONFLICT DO NOTHING;

INSERT INTO pacientes (usuario_id, tipo_documento_id, documento, fecha_nacimiento)
SELECT u.id, t.id, v.documento, v.nacimiento::date
FROM (VALUES
    ('paciente@healthtrace.com', '1020304050', '1990-05-14'),
    ('paciente2@healthtrace.com', '1030405060', '1985-11-02'),
    ('paciente3@healthtrace.com', '1040506070', '2001-07-23')
) AS v (email, documento, nacimiento)
JOIN usuarios u ON u.email = v.email
JOIN tipos_documento t ON t.codigo = 'CC'
ON CONFLICT DO NOTHING;

INSERT INTO empleados_farmacia (usuario_id, farmacia_id)
SELECT u.id, f.id
FROM usuarios u
JOIN farmacias f ON f.nit = '900123456-1'
WHERE u.email IN ('farmacia@healthtrace.com', 'farmacia2@healthtrace.com')
ON CONFLICT DO NOTHING;
