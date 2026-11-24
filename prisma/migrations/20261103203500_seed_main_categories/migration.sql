INSERT INTO "Category" ("id", "name", "slug", "updatedAt")
VALUES
  (md5('Presentes'), 'Presentes', 'presentes', CURRENT_TIMESTAMP),
  (md5('Personalizados'), 'Personalizados', 'personalizados', CURRENT_TIMESTAMP),
  (md5('Personalizados em 3D'), 'Personalizados em 3D', 'personalizados-em-3d', CURRENT_TIMESTAMP),
  (md5('Empresas e Igrejas'), 'Empresas e Igrejas', 'empresas-e-igrejas', CURRENT_TIMESTAMP),
  (md5('Kits'), 'Kits', 'kits', CURRENT_TIMESTAMP),
  (md5('Canecas e Garrafas'), 'Canecas e Garrafas', 'canecas-e-garrafas', CURRENT_TIMESTAMP),
  (md5('Papelaria'), 'Papelaria', 'papelaria', CURRENT_TIMESTAMP)
ON CONFLICT ("name") DO NOTHING;
