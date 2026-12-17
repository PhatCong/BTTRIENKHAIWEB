/**
 * @typedef {Object} Course
 * @property {number} id
 * @property {string} courseName
 * @property {number} duration - Hours.
 * @property {number} tuition - VND.
 * @property {string} description
 * @property {boolean} status - true: open; false: closed.
 */

/** @type {ReadonlyArray<Readonly<Course>>} */
const courses = Object.freeze([
  {
    "id": 1,
    "courseName": "Lập trình React cơ bản",
    "duration": 40,
    "tuition": 2500000,
    "description": "Xây dựng giao diện với component, props, state và React Hooks.",
    "status": true
  },
  {
    "id": 2,
    "courseName": "Lập trình Node.js và Express",
    "duration": 45,
    "tuition": 3000000,
    "description": "Xây dựng REST API, xử lý middleware và triển khai Backend.",
    "status": true
  },
  {
    "id": 3,
    "courseName": "JavaScript nâng cao",
    "duration": 36,
    "tuition": 2200000,
    "description": "Thực hành ES modules, Promise, async/await và thao tác mảng.",
    "status": false
  },
  {
    "id": 4,
    "courseName": "Thiết kế Web với HTML và CSS",
    "duration": 30,
    "tuition": 1800000,
    "description": "Thiết kế trang web, bố cục Flexbox, Grid và responsive.",
    "status": true
  },
  {
    "id": 5,
    "courseName": "React nâng cao",
    "duration": 50,
    "tuition": 3500000,
    "description": "Thực hành React Router, quản lý trạng thái và tối ưu giao diện.",
    "status": false
  },
  {
    "id": 6,
    "courseName": "Tin học văn phòng",
    "duration": 24,
    "tuition": 1200000,
    "description": "Thực hành Word, Excel và PowerPoint phục vụ học tập, công việc.",
    "status": true
  },
  {
    "id": 7,
    "courseName": "Lập trình Python cơ bản",
    "duration": 40,
    "tuition": 2400000,
    "description": "Làm quen biến, cấu trúc điều khiển, hàm và xử lý tệp.",
    "status": true
  },
  {
    "id": 8,
    "courseName": "Cơ sở dữ liệu SQL",
    "duration": 32,
    "tuition": 2000000,
    "description": "Thiết kế cơ sở dữ liệu quan hệ và thực hành truy vấn SQL.",
    "status": false
  }
].map((course) => Object.freeze(course)));

export default courses;
