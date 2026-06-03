-- =============================================
-- Kategoriler Seed Verisi
-- =============================================

INSERT INTO service_categories (slug, name_nl, name_fr, name_en, token_cost, icon)
VALUES
  ('electrician', 'Elektricien', 'Électricien', 'Electrician', 2, 'Zap'),
  ('plumber', 'Loodgieter', 'Plombier', 'Plumber', 2, 'Wrench'),
  ('painter', 'Schilder', 'Peintre', 'Painter', 1, 'Paintbrush'),
  ('carpenter', 'Timmerman', 'Charpentier', 'Carpenter', 2, 'Hammer'),
  ('locksmith', 'Slotenmaker', 'Serrurier', 'Locksmith', 2, 'Key'),
  ('hvac', 'HVAC Technicus', 'Technicien CVC', 'HVAC Technician', 3, 'Thermometer'),
  ('cleaning', 'Schoonmaker', 'Nettoyeur', 'Cleaner', 1, 'Sparkles'),
  ('renovation', 'Renovatie', 'Rénovation', 'Renovation', 3, 'Home')
ON CONFLICT (slug) DO NOTHING;

-- Token Paketleri Seed Verisi
INSERT INTO token_packages (name, token_count, price_eur, stripe_price_id)
VALUES
  ('starter', 5, 7.00, 'price_starter_placeholder'),
  ('popular', 15, 18.00, 'price_popular_placeholder'),
  ('pro', 40, 40.00, 'price_pro_placeholder')
ON CONFLICT DO NOTHING;
