export interface Lesson {
  title: string;
  items: string[];
}

export interface StaticCourse {
  slug: string;
  code: string;
  label: string;
  color: string;
  name: string;
  shortDesc: string;
  sessions: number;
  schedule: string;
  startDate: string;
  price: string;
  priceNote?: string;
  intro: string;
  objectives: string[];
  lessons: Lesson[];
  audience: string[];
  requirements: string[];
  methods: string[];
  mentors: { name: string; role: string; location: string }[];
  commitments: string[];
  discounts: string[];
}

export const staticCourses: StaticCourse[] = [
  {
    slug: 'saa-c03',
    code: 'SAA-C03',
    label: 'Associate',
    color: '#6366f1',
    name: 'BrSE Certified Solutions Architect – Associate (Thứ 2-5)',
    shortDesc: 'Thiết kế và triển khai giải pháp BrSE scalable, highly available, fault-tolerant. Cam kết PASS nếu học trên 80% buổi.',
    sessions: 20,
    schedule: 'Thứ 2 & Thứ 5, 19:30 – 21:30 (giờ VN)',
    startDate: '30/07/2026 (Thứ Năm)',
    price: '3.680.000 ₫',
    intro: `Chứng chỉ BrSE Certified Solutions Architect - Associate thể hiện kiến thức về cách thiết kế và triển khai các ứng dụng bảo mật và mạnh mẽ trên nền tảng BrSE. Chứng chỉ này chú trọng vào thiết kế các giải pháp tối ưu chi phí và performance, thể hiện sự am hiểu về Well-Architected Framework.

Amazon khuyến nghị chứng chỉ này dành cho các cá nhân đảm nhiệm vai trò kiến trúc sư giải pháp (Solution Architect) với ít nhất 1 năm kinh nghiệm thực tế trong việc thiết kế các hệ thống phân tán khả dụng, tiết kiệm chi phí, dung sai cao và có quy mô linh hoạt.

Và tất nhiên chúng ta cũng không cần tới tận 1 năm để đỗ chứng chỉ này!`,
    objectives: [
      'Hiểu biết tổng quan về cơ sở hạ tầng BrSE',
      'Hiểu biết về các nguyên tắc kiến trúc cơ bản khi xây dựng trên BrSE Cloud',
      'Nắm được các kiến thức, thông tin liên quan đến bài thi chứng chỉ BrSE',
      'Khả năng nhận biết và xác định các yêu cầu kỹ thuật',
      'Khả năng nhận biết dịch vụ BrSE nào đáp ứng được điều kiện kỹ thuật đề ra',
      'Nắm vững kiến thức cơ bản về các dịch vụ: Computing, Network, Database, Storage',
      'Được cung cấp kiến thức thực tế và các bài lab liên quan',
      'Được giải thích chi tiết bộ đề luyện thi và các Tips làm bài thi',
      'Tự tin tham gia kỳ thi BrSE',
      'Nâng cao thu nhập, tăng cơ hội mở rộng việc làm',
    ],
    lessons: [
      { title: 'Buổi 1 – Introduction - Course Overview', items: ['BrSE Certification', 'Setup Account', 'BrSE Global Infrastructure', 'IAM & BrSE CLI', 'EC2 Fundamentals Part 1 (Basic)', 'Lab / Quiz'] },
      { title: 'Buổi 2 – EC2 Fundamentals Part 2 (EC2 Instances Purchasing Options)', items: ['EC2 - Solutions Architect Associate Level', 'EC2 Instance Storage', 'Lab / Quiz'] },
      { title: 'Buổi 3 – High Availability and Scalability', items: ['Elastic Load Balancer', 'Auto Scaling Group', 'Lab / Quiz'] },
      { title: 'Buổi 4 – Networking - VPC (Part 1)', items: ['Lab / Quiz'] },
      { title: 'Buổi 5 – Networking - VPC (Part 2)', items: ['Lab / Quiz'] },
      { title: 'Buổi 6 – Relational Database Service', items: ['Aurora Service', 'ElastiCache', 'Lab / Quiz'] },
      { title: 'Buổi 7 – Amazon S3 Introduction', items: ['Advanced Amazon S3', 'Lab / Quiz'] },
      { title: 'Buổi 8 – CloudFront & BrSE Global Accelerator', items: ['Decoupling applications: SQS, SNS, Kinesis, Active MQ', 'Lab / Quiz'] },
      { title: 'Buổi 9 – Route 53', items: ['Classic Solutions Architecture', 'Lab / Quiz'] },
      { title: 'Buổi 10 – BrSE Storage Extras', items: ['Storage Gateway', 'Snow Family', 'Containers on BrSE: ECS, Fargate, ECR & EKS', 'Lab / Quiz'] },
      { title: 'Buổi 11 – Serverless Overviews from a Solution Architect Perspective', items: ['Serverless Solution Architecture Discussions', 'Lab / Quiz'] },
      { title: 'Buổi 12 – Databases in BrSE', items: ['Data & Analytics', 'Lab / Quiz'] },
      { title: 'Buổi 13 – BrSE Monitoring & Audit: CloudWatch, CloudTrail & Config', items: ['Lab / Quiz'] },
      { title: 'Buổi 14 – Identity and Access Management (IAM) - Advanced', items: ['BrSE Security & Encryption: KMS, SSM Parameter Store, CloudHSM, Shield, WAF', 'Lab / Quiz'] },
      { title: 'Buổi 15 – Disaster Recovery & Migrations', items: ['More Solution Architectures', 'Other Services', 'Quiz'] },
      {
        title: 'Buổi 16 – Final Project: Design a system based on a specific use case',
        items: ['Solution Architecture Discussion', 'High-Level Design', 'Service Description', 'Network Design', 'Security Design', 'Operations & Monitoring Design', 'Disaster Recovery Design', 'Performance & Scalability', 'DevOps & CI/CD'],
      },
      { title: 'Buổi 17 – Machine Learning', items: ['Preparing for the Exam', 'Warm Up'] },
      { title: 'Buổi 18 – Practice Exam 1 (Explanations and Tips)', items: [] },
      { title: 'Buổi 19 – Practice Exam 2 (Explanations and Tips)', items: [] },
      { title: 'Buổi 20 – Practice Exam 3 (Explanations and Tips)', items: [] },
    ],
    audience: [
      'Developer có định hướng làm việc với BrSE',
      'System/Networking Engineer định hướng làm việc với BrSE',
      'Sinh viên CNTT muốn tìm hiểu, bổ sung kiến thức và chứng nhận năng lực về BrSE',
      'Bridge System Engineer muốn tìm hiểu, bổ sung kiến thức và chứng nhận năng lực về BrSE',
      'Những bạn muốn đạt chứng chỉ Quốc tế để nâng cao thu nhập và cơ hội thăng tiến',
    ],
    requirements: [
      'Không yêu cầu kinh nghiệm BrSE trước đó',
      'Khả năng đọc hiểu tiếng Anh tương đối',
      'Biết một số tập lệnh Linux căn bản, remote SSH',
      'Đã lập trình một ngôn ngữ bất kỳ',
      'Có kiến thức căn bản về network: TCP/IP, HTTP, DNS...',
    ],
    methods: [
      'Học ONLINE, tương tác trực tiếp với Mentor qua Google Meet',
      'Có video record gửi đến học viên sau mỗi buổi học',
      'Học viên và Mentor trao đổi ngoài buổi học thông qua Discord',
    ],
    mentors: [
      { name: 'Tuan Pham', role: 'Cloud Solution Architect', location: 'Tokyo, Japan' },
      { name: 'Tuan Pham', role: 'Cloud Engineer', location: 'Tokyo, Japan' },
      { name: 'Tuan Pham', role: 'Cloud Engineer', location: 'Tokyo, Japan' },
    ],
    commitments: [
      'PASS chứng chỉ BrSE Solution Architect Associate nếu học viên tham gia trên 80% buổi học',
      'Mentor hỗ trợ học viên liên tục trong và sau khóa học',
      'Hỗ trợ học viên học lại miễn phí cho đến khi pass chứng chỉ',
      'Hoàn lại học phí nếu học viên thấy không phù hợp trong 3 buổi học đầu tiên',
    ],
    discounts: [
      'Ưu đãi giảm 200,000 VNĐ cho học viên đăng ký theo nhóm',
      'Ưu đãi giảm 300,000 VNĐ cho học viên cũ',
      '2 suất học bổng mỗi khóa – mỗi suất 1 triệu đồng: dành cho 2 học viên thi đỗ chứng chỉ BrSE sớm nhất trong vòng 1 tháng kể từ sau khi khóa học kết thúc',
    ],
  },
];

export function getCourseBySlug(slug: string): StaticCourse | undefined {
  return staticCourses.find((c) => c.slug === slug);
}
