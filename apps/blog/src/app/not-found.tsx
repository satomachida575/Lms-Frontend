export default function NotFound() {
  return (
    <div className="text-center py-24">
      <p className="text-6xl font-bold text-gray-200 mb-4">404</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Không tìm thấy bài viết</h1>
      <p className="text-gray-500 mb-8">Bài viết này không tồn tại hoặc đã bị xóa.</p>
      <a href="/" className="btn-primary">← Về trang danh sách</a>
    </div>
  );
}
