-- RN-01: las entradas clínicas son inmutables. La base de datos bloquea cualquier UPDATE o DELETE,
-- aunque venga de fuera de la API (por ejemplo, pgAdmin).

CREATE FUNCTION bloquear_cambios() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Las entradas clínicas son inmutables';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER entradas_inmutables
BEFORE UPDATE OR DELETE ON entradas_clinicas
FOR EACH ROW EXECUTE FUNCTION bloquear_cambios();
