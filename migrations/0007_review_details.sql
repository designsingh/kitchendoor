-- Optional "Tips and pay details" answers on a review. Additive only: every column is nullable (NULL = skipped).
-- Shown to the public only as aggregates ("4 of 6 reviewers say ..."), only above the PAY_FLOOR minimum count, and only per venue.
ALTER TABLE reviews ADD COLUMN tip_basis TEXT CHECK (tip_basis IS NULL OR tip_basis IN ('sales', 'tips', 'unsure'));          -- tip-out is calculated on sales or on tips received
ALTER TABLE reviews ADD COLUMN mgr_tip_share TEXT CHECK (mgr_tip_share IS NULL OR mgr_tip_share IN ('yes', 'no', 'unsure'));  -- managers or supervisors take a share of tips
ALTER TABLE reviews ADD COLUMN tip_breakdown TEXT CHECK (tip_breakdown IS NULL OR tip_breakdown IN ('yes', 'no', 'unsure'));  -- they show you how the tip pool / tip-out is calculated
ALTER TABLE reviews ADD COLUMN trial_shift TEXT CHECK (trial_shift IS NULL OR trial_shift IN ('yes', 'no', 'unsure'));        -- they asked for an unpaid trial shift or stage
ALTER TABLE reviews ADD COLUMN trial_hours REAL CHECK (trial_hours IS NULL OR (trial_hours >= 0.5 AND trial_hours <= 40));    -- rough hours of that trial (only kept when trial_shift = 'yes')
ALTER TABLE reviews ADD COLUMN pay_on_time TEXT CHECK (pay_on_time IS NULL OR pay_on_time IN ('yes', 'no', 'unsure'));       -- pay always arrived on time
