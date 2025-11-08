CREATE TABLE roles ( -- roles নামের টেবিল তৈরি করছে
  id INT PRIMARY KEY AUTO_INCREMENT, -- প্রতিটি role এর জন্য ইউনিক ID, অটো ইনক্রিমেন্ট হবে
  name VARCHAR(100) NOT NULL, -- role এর নাম, খালি রাখা যাবে না
  slug VARCHAR(100) NOT NULL, -- ইউনিক স্লাগ (URL-friendly নাম), খালি রাখা যাবে না
  description TEXT, -- role এর বিস্তারিত বিবরণ
  permissions JSON DEFAULT NULL, -- role এর অনুমতিগুলোর JSON ফরম্যাটে ডেটা, ডিফল্ট NULL
  created_by BIGINT, -- কে তৈরি করেছে তার user ID
  updated_by BIGINT, -- কে আপডেট করেছে তার user ID
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- কখন তৈরি হয়েছে, ডিফল্ট বর্তমান সময়
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- কখন আপডেট হয়েছে, আপডেট হলে সময় পরিবর্তন হবে
  deleted_at TIMESTAMP NULL, -- কখন ডিলিট হয়েছে (soft delete), NULL হলে ডিলিট হয়নি
  tenant_id BIGINT NOT NULL, -- কোন tenant এর জন্য role, খালি রাখা যাবে না
  CONSTRAINT uq_roles_tenant_slug UNIQUE (tenant_id, slug) -- tenant অনুযায়ী slug ইউনিক থাকবে
);
CREATE INDEX idx_roles_tenant ON roles(tenant_id); -- tenant_id এর উপর ইনডেক্স তৈরি করে দ্রুত সার্চের জন্য
CREATE INDEX idx_roles_name ON roles(name); -- name এর উপর ইনডেক্স তৈরি করে দ্রুত সার্চের জন্য
CREATE INDEX idx_roles_slug ON roles(slug); -- slug এর উপর ইনডেক্স তৈরি করে দ্রুত সার্চের জন্য
-- roles টেবিলের জন্য ইনডেক্স তৈরি করা হয়েছে যাতে tenant_id, name, এবং slug এর উপর দ্রুত সার্চ করা যায়
