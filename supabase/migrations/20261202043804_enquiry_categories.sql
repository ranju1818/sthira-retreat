-- Enquiry categories for the Sthira Yoga and Anāhata Sound partnership preview.
--
-- Additive only. No existing row, value or function is changed, so stored
-- enquiries and any deployment still running the earlier code keep working.
-- Existing values are relabelled in the application, not in the database:
--   private_yoga       -> Sthira Yoga
--   retreat            -> Malta Retreats
--   private_experience -> Private Experiences
--   partnership        -> Partnerships
alter type public.enquiry_type add value if not exists 'sound';
alter type public.enquiry_type add value if not exists 'yoga_sound';
alter type public.enquiry_type add value if not exists 'international_retreat';
