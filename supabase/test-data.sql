-- Test data for Auto Parts Marketplace
-- Run this SQL in your Supabase SQL editor
-- 
-- This test data uses your actual user ID: a7c46cd9-2f63-452b-9c09-9c71823c7d4e
-- All listings will be created under your profile.

-- First, let's create a test profile for your user
INSERT INTO profiles (id, display_name, avatar_url, parish, created_at) VALUES
('a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 'Test User', null, 'Kingston', NOW())
ON CONFLICT (id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  parish = EXCLUDED.parish,
  created_at = EXCLUDED.created_at;

-- Test listings using your user ID
INSERT INTO listings (
  id, 
  user_id, 
  title, 
  description, 
  listing_type, 
  price, 
  currency, 
  parish, 
  make, 
  model, 
  year, 
  condition, 
  images, 
  status, 
  created_at, 
  updated_at
) VALUES

-- BMW Parts (I Have)
('11111111-1111-1111-1111-111111111111', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'BMW E46 320i Engine - Complete', 
 'Complete BMW E46 320i engine with 120k miles. Engine runs well, no leaks, recently serviced. Includes all accessories. Perfect for restoration project or engine swap.', 
 'have', 85000, 'JMD', 'Kingston', 'BMW', '320i', '2003', 'used', 
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", "https://images.unsplash.com/photo-1563720223185-11003d516935?w=400"]', 
 'active', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),

('22222222-2222-2222-2222-222222222222', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'BMW E90 Headlights - Pair', 
 'OEM BMW E90 headlights in excellent condition. No cracks, no moisture. Perfect for 2005-2011 3 Series.', 
 'have', 25000, 'JMD', 'Kingston', 'BMW', '3 Series', '2008', 'used', 
 '["https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400"]', 
 'active', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),

-- Honda Parts (I Have)
('33333333-3333-3333-3333-333333333333', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Honda Civic Si Transmission', 
 'Manual transmission from 2010 Honda Civic Si. Shifts smooth, no grinding. 80k miles. Great upgrade for regular Civic.', 
 'have', 45000, 'JMD', 'St. Andrew', 'Honda', 'Civic Si', '2010', 'used', 
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400"]', 
 'active', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

('44444444-4444-4444-4444-444444444444', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Honda Accord Head Gasket Set', 
 'New OEM head gasket set for Honda Accord 2008-2012. Still in original packaging. Perfect for engine rebuild.', 
 'have', 12000, 'JMD', 'St. Andrew', 'Honda', 'Accord', '2010', 'new', 
 '["https://images.unsplash.com/photo-1563720223185-11003d516935?w=400"]', 
 'active', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '5 hours'),

-- Toyota Parts (I Need)
('55555555-5555-5555-5555-555555555555', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Toyota Corolla Alternator', 
 'Looking for working alternator for 2015 Toyota Corolla. Must be in good condition, no rebuilds. Willing to pay fair price.', 
 'need', 15000, 'JMD', 'St. James', 'Toyota', 'Corolla', '2015', 'used', 
 '[]', 
 'active', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),

('66666666-6666-6666-6666-666666666666', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Toyota Camry Brake Pads - Front', 
 'Need front brake pads for 2018 Toyota Camry. Prefer ceramic pads. New or lightly used acceptable.', 
 'need', 8000, 'JMD', 'St. James', 'Toyota', 'Camry', '2018', 'new', 
 '[]', 
 'active', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '6 hours'),

-- Ford Parts (I Have)
('77777777-7777-7777-7777-777777777777', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Ford Focus ST Turbo', 
 'Garrett turbo from 2013 Ford Focus ST. Low miles, no shaft play. Perfect for Focus ST or other Ford applications.', 
 'have', 65000, 'JMD', 'St. Catherine', 'Ford', 'Focus ST', '2013', 'used', 
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", "https://images.unsplash.com/photo-1563720223185-11003d516935?w=400", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400"]', 
 'active', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),

('88888888-8888-8888-8888-888888888888', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Ford Ranger Clutch Kit', 
 'Complete clutch kit for 2016 Ford Ranger. Includes pressure plate, clutch disc, and throwout bearing. New in box.', 
 'have', 18000, 'JMD', 'St. Catherine', 'Ford', 'Ranger', '2016', 'new', 
 '["https://images.unsplash.com/photo-1563720223185-11003d516935?w=400"]', 
 'active', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),

-- Nissan Parts (I Need)
('99999999-9999-9999-9999-999999999999', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Nissan Altima CV Axles', 
 'Looking for CV axles for 2012 Nissan Altima. Both sides needed. Must be in good condition with no torn boots.', 
 'need', 22000, 'JMD', 'St. Catherine', 'Nissan', 'Altima', '2012', 'used', 
 '[]', 
 'active', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Nissan Sentra Air Filter', 
 'Need air filter for 2019 Nissan Sentra. OEM preferred but aftermarket acceptable if good quality.', 
 'need', 3000, 'JMD', 'St. Catherine', 'Nissan', 'Sentra', '2019', 'new', 
 '[]', 
 'active', NOW() - INTERVAL '1 hour', NOW() - INTERVAL '1 hour'),

-- Mercedes Parts (I Have)
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Mercedes C-Class Headlights', 
 'Pair of Mercedes C-Class W204 headlights. Xenon bulbs included. Excellent condition, no damage.', 
 'have', 35000, 'JMD', 'Manchester', 'Mercedes', 'C-Class', '2011', 'used', 
 '["https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400"]', 
 'active', NOW() - INTERVAL '1 week', NOW() - INTERVAL '1 week'),

('cccccccc-cccc-cccc-cccc-cccccccccccc', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Mercedes E-Class Brake Rotors', 
 'Front brake rotors for Mercedes E-Class W211. Drilled and slotted. Brand new, never installed.', 
 'have', 28000, 'JMD', 'Manchester', 'Mercedes', 'E-Class', '2008', 'new', 
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400"]', 
 'active', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),

-- Audi Parts (I Need)
('dddddddd-dddd-dddd-dddd-dddddddddddd', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Audi A4 Timing Belt Kit', 
 'Looking for complete timing belt kit for 2010 Audi A4. Must include belt, tensioner, and water pump.', 
 'need', 25000, 'JMD', 'St. Ann', 'Audi', 'A4', '2010', 'new', 
 '[]', 
 'active', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),

('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Audi Q5 Suspension Struts', 
 'Need front suspension struts for 2015 Audi Q5. OEM or high-quality aftermarket acceptable.', 
 'need', 45000, 'JMD', 'St. Ann', 'Audi', 'Q5', '2015', 'used', 
 '[]', 
 'active', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days'),

-- Mazda Parts (I Have)
('ffffffff-ffff-ffff-ffff-ffffffffffff', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Mazda MX-5 Miata Soft Top', 
 'Black soft top for Mazda MX-5 Miata NA/NB. Good condition, no tears. Includes frame and hardware.', 
 'have', 32000, 'JMD', 'Westmoreland', 'Mazda', 'MX-5 Miata', '2000', 'used', 
 '["https://images.unsplash.com/photo-1563720223185-11003d516935?w=400", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400"]', 
 'active', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),

('11111112-1111-1111-1111-111111111111', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Mazda 3 Exhaust System', 
 'Cat-back exhaust system for Mazda 3 2010-2013. Stainless steel, good sound, not too loud.', 
 'have', 18000, 'JMD', 'Westmoreland', 'Mazda', '3', '2012', 'used', 
 '["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400"]', 
 'active', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '5 hours'),

-- Some sold/closed listings for variety
('22222223-2222-2222-2222-222222222222', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'BMW E36 M3 Wheels - SOLD', 
 'Set of 4 BMW E36 M3 wheels with tires. 17 inch, good condition. SOLD to local buyer.', 
 'have', 40000, 'JMD', 'Kingston', 'BMW', 'M3', '1998', 'used', 
 '["https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400"]', 
 'sold', NOW() - INTERVAL '1 week', NOW() - INTERVAL '2 days'),

('33333334-3333-3333-3333-333333333333', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Honda Civic Type R Intake - CLOSED', 
 'Cold air intake for Honda Civic Type R. Decided to keep for my own project.', 
 'have', 15000, 'JMD', 'St. Andrew', 'Honda', 'Civic Type R', '2017', 'used', 
 '[]', 
 'closed', NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day');

-- Test comments using your user ID
INSERT INTO comments (id, listing_id, user_id, message, price_offer, created_at) VALUES
('11111113-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Is the engine still available? What''s the compression like?', null, NOW() - INTERVAL '1 day'),

('11111114-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Interested in the engine. Can you send more photos of the internals?', 80000, NOW() - INTERVAL '12 hours'),

('11111115-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'How many miles on the transmission? Any issues with 3rd gear?', null, NOW() - INTERVAL '2 days'),

('11111116-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'I have a working alternator from a 2014 Corolla. Will that work?', null, NOW() - INTERVAL '6 hours'),

('11111117-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'Is this the stock turbo or aftermarket? What boost pressure was it running?', 60000, NOW() - INTERVAL '1 day');

-- Test favorites using your user ID
INSERT INTO favorites (user_id, listing_id, created_at) VALUES
('a7c46cd9-2f63-452b-9c09-9c71823c7d4e', '11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '1 day'),
('a7c46cd9-2f63-452b-9c09-9c71823c7d4e', '33333333-3333-3333-3333-333333333333', NOW() - INTERVAL '2 days'),
('a7c46cd9-2f63-452b-9c09-9c71823c7d4e', '77777777-7777-7777-7777-777777777777', NOW() - INTERVAL '3 days'),
('a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', NOW() - INTERVAL '1 day'),
('a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 'ffffffff-ffff-ffff-ffff-ffffffffffff', NOW() - INTERVAL '4 days');

-- Test reports using your user ID
INSERT INTO reports (id, listing_id, reporter_id, reason, created_at) VALUES
('11111118-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'This listing seems suspicious. The price is too low for a complete engine.', NOW() - INTERVAL '1 day'),

('11111119-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', 'a7c46cd9-2f63-452b-9c09-9c71823c7d4e', 
 'The photos don''t match the description. This doesn''t look like a Focus ST turbo.', NOW() - INTERVAL '2 days');

-- Verify the data was inserted
SELECT 'Profiles inserted:' as info, COUNT(*) as count FROM profiles
UNION ALL
SELECT 'Listings inserted:', COUNT(*) FROM listings
UNION ALL
SELECT 'Comments inserted:', COUNT(*) FROM comments
UNION ALL
SELECT 'Favorites inserted:', COUNT(*) FROM favorites
UNION ALL
SELECT 'Reports inserted:', COUNT(*) FROM reports;
