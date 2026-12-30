# Trang quản trị game

Áp dụng các migration trong thư mục `supabase/migrations` theo thứ tự tên tệp. Migration quản trị cần các bảng hồ sơ, bản lưu và hạn mức pháo hoa từ những migration trước.

## Tài khoản `AdminNMDT`

1. Trong **Authentication → Users → Add user → Create new user**, tạo tài khoản với email nội bộ `adminnmdt@nhaminhdontet.example` và mật khẩu bạn chọn. Bật **Auto Confirm User**. Đây là địa chỉ nội bộ để Supabase Auth nhận dạng tài khoản.
2. Chạy câu lệnh đã điền UUID của `AdminNMDT` trong **SQL Editor**:

```sql
insert into game_admin_private.admins (user_id)
values ('78f49279-9257-4673-9ab9-6b459eca8465')
on conflict do nothing;
```

3. Mở `/admin`, nhập `AdminNMDT` cùng mật khẩu đã đặt. Với tài khoản quản trị khác, dùng email của tài khoản đã được cấp quyền.

Dashboard sử dụng phiên đăng nhập Supabase hiện có. Với email nội bộ, đổi mật khẩu bằng quyền quản trị Supabase.

- **Tổng quan** đếm số tài khoản, bản lưu, hoạt động hôm nay và tài khoản đã vào game trong 5 phút gần nhất. Lượng chơi gần đây tính theo tài khoản đăng nhập, theo tín hiệu khi tab game đang hiển thị.
- **Nội dung** sửa thông báo trong game và tiêu đề, mô tả của từng chặng Hành trình Tết.
- **Lối chơi** chỉnh xu khởi đầu cho lượt chơi mới, thời gian luộc, năng lượng cần cho mẻ bánh mới và hạn mức pháo hoa trước hoặc sau khi hoàn thành Sổ Du Xuân.
- **Vật phẩm** tạo, đổi tên, giá, hình ảnh và trạng thái bày bán. Ảnh từ kho `game-item-images` được công khai để game hiển thị. Kích thước tối đa là 2 MB mỗi ảnh.
- **Bộ trang trí** tạo hoặc chỉnh tên, giá, mô tả và danh sách vật phẩm trong mỗi bộ.
- **Tài khoản** tìm theo tên, email hoặc mã tài khoản, xem lần chơi gần nhất, đổi tên và tạm khóa hoặc mở khóa quyền chơi. Tài khoản quản trị được bảo vệ khỏi thao tác này.

Nội dung, vật phẩm và thông số được tải khi mở lại game. Để thu hồi quyền quản trị, xóa UUID tương ứng khỏi `game_admin_private.admins` trong SQL Editor.
