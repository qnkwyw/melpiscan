# ตั้งค่าคลังตอนออนไลน์ของ MelpiScan

ตอนที่เผยแพร่จะเปิดให้อ่านได้สาธารณะ ส่วนการอัปโหลดและลบจำกัดด้วยนโยบายฐานข้อมูล Supabase ไม่ใช่เพียงการซ่อนปุ่มบนหน้าเว็บ

## ตั้งค่า Supabase

1. สร้างโปรเจกต์ Supabase และสร้างบัญชีเจ้าของหนึ่งบัญชีใน **Authentication → Users** ด้วยอีเมลและรหัสผ่านของคุณ
2. ใน **Authentication → Settings** ปิดการสมัครสมาชิกสาธารณะ เพื่อไม่ให้ผู้ชมสร้างบัญชีจากเว็บไซต์
3. รันไฟล์ `supabase-setup.sql` ใน **SQL Editor** ของโปรเจกต์ ไฟล์นี้ตั้งนโยบายให้ UID เจ้าของที่กำหนดไว้เท่านั้นเผยแพร่หรือลบตอน และให้ผู้เข้าชมอ่านตอนสาธารณะได้
4. `supabase-config.js` ตั้งค่า Project URL, publishable key และ UID เจ้าของไว้แล้ว
5. หลังรัน SQL และเผยแพร่ไฟล์เว็บไซต์เวอร์ชันใหม่ขึ้น GitHub Pages ให้เข้าสู่ระบบด้วยบัญชีเจ้าของเพื่ออัปโหลด PNG ตอนที่รวมแล้ว

หากจำรหัสผ่านไม่ได้ ให้กด **ลืมรหัสผ่าน?** บนหน้าเข้าสู่ระบบ กรอกอีเมลเจ้าของ แล้วเปิดลิงก์ที่ส่งไปทางอีเมลเพื่อตั้งรหัสผ่านใหม่

ห้ามใส่ `service_role` key ลงใน `supabase-config.js` หรือไฟล์ใดที่เผยแพร่สู่เว็บ คีย์ดังกล่าวมีสิทธิ์ข้ามนโยบายความปลอดภัย ส่วน anon/publishable key ใช้ในเว็บได้ โดยต้องคงนโยบายใน SQL ไว้

อีเมลของเจ้าของไม่ถูกใส่ในโค้ดหน้าเว็บ นโยบายฐานข้อมูลอ้างอิง UUID เจ้าของแทน ไฟล์ภาพและชื่อตอนที่เผยแพร่จะอ่านได้โดยผู้เข้าชมทุกคน และถูกเก็บใน Supabase ไม่ใช่ใน GitHub Repository

## เปิดใช้ Discord Login

1. สร้างแอปใน [Discord Developer Portal](https://discord.com/developers/applications) แล้วเปิด **OAuth2** เพิ่ม Redirect URL นี้:

   `https://dghblczzyavqgovkpyog.supabase.co/auth/v1/callback`

2. ใน Supabase เปิด **Authentication → Sign In / Providers → Discord** เปิดใช้งาน แล้วใส่ Discord Client ID และ Client Secret จาก Developer Portal
3. ใน **Authentication → URL Configuration** ตั้ง Site URL เป็น `https://qnkwyw.github.io/melpiscan/` และเพิ่ม URL เดียวกันใน Redirect URLs
4. เข้าสู่ MelpiScan ด้วยอีเมล/รหัสผ่านเจ้าของก่อน แล้วกด **เชื่อม Discord** เพื่อผูกบัญชี Discord เข้ากับ Supabase UID เดิม หลังจากนั้นจึงใช้ **เข้าสู่ระบบด้วย Discord** ได้

การผูก Discord เข้ากับบัญชีเดิมสำคัญต่อสิทธิ์เจ้าของ หากเข้าสู่ระบบ Discord ก่อนเชื่อม ระบบอาจสร้าง UID ใหม่ซึ่งไม่มีสิทธิ์เผยแพร่ตอน เก็บ Client Secret ไว้ใน Supabase เท่านั้น ห้ามใส่ในโค้ดเว็บหรือส่งในแชต

เว็บไซต์รองรับภาษาไทยและอังกฤษ โดยจำค่าภาษาแยกตามเบราว์เซอร์
