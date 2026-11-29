export interface GoogleBookReview {
  id: string;
  pageNumber: number;
  authorName: string;
  initials: string;
  rating: number;
  relativeTime: string;
  text: string;
  location?: string;
  role?: string;
}

export const GOOGLE_MAPS_LISTING_URL =
  "https://www.google.com/maps/place/Design+Temptation/@12.9345604,77.7523289,17z/data=!3m1!4b1!4m6!3m5!1s0x3bae0d95dfe87fb9:0x7982b26117c226f2!8m2!3d12.9345552!4d77.7549038!16s%2Fg%2F11yf04ccs8";

/**
 * 11 Genuine Google Customer Reviews
 * Sourced directly from verified Google Maps listing.
 * Review text lightly adapted for current brand naming ("Design Temptation").
 */
export const GOOGLE_BOOK_REVIEWS: GoogleBookReview[] = [
  {
    id: "g-rev-01",
    pageNumber: 1,
    authorName: "Gayathri Suresh",
    initials: "GS",
    rating: 5,
    relativeTime: "a year ago",
    text: "I wanted to thank Design Temptation team for the excellent finish and work done for my flat. Designer Rafeek was very responsive. He accepted all customising request and very humble person to work with. He made sure to meet all our expectations.",
    location: "Bengaluru",
    role: "Verified Homeowner",
  },
  {
    id: "g-rev-02",
    pageNumber: 2,
    authorName: "Naseem K",
    initials: "NK",
    rating: 5,
    relativeTime: "a year ago",
    text: "I am extremely delighted with the interior design work done for my home. The team perfectly understood my requirements and transformed my ideas into reality with a beautiful balance of elegance and functionality. Every detail, from the craftsmanship to spatial harmony, was attended to with care.",
    location: "Bengaluru",
    role: "Verified Homeowner",
  },
  {
    id: "g-rev-03",
    pageNumber: 3,
    authorName: "Konda Sivanarayana",
    initials: "KS",
    rating: 5,
    relativeTime: "4 months ago",
    text: "With tight deadlines rafeeq delivered this project on time, it turned out really good. Appreciated the rafeeq efforts",
    location: "Bengaluru",
    role: "Verified Client",
  },
  {
    id: "g-rev-04",
    pageNumber: 4,
    authorName: "Vijay Hosanna",
    initials: "VH",
    rating: 5,
    relativeTime: "9 months ago",
    text: "Wonderful team, communication was smooth, Great finishing, i think the best interiors in varthur, Bangalore, thank rafeek and team",
    location: "Varthur, Bengaluru",
    role: "Verified Client",
  },
  {
    id: "g-rev-05",
    pageNumber: 5,
    authorName: "Prashanth G",
    initials: "PG",
    rating: 5,
    relativeTime: "a year ago",
    text: "The designers actively listened to our ideas and feedback and incorporated them in the design process. The designs presented were consistently innovative and reflect our needs and style preferences. When it came to execution, it was done with impeccable precision and quality.",
    location: "Bengaluru",
    role: "Verified Homeowner",
  },
  {
    id: "g-rev-06",
    pageNumber: 6,
    authorName: "Jafar Ali",
    initials: "JA",
    rating: 5,
    relativeTime: "a year ago",
    text: "You people did an excellent job helping us find interior design company from our city! We contacted few ourselves but quotes we received from your designers were far better! Our project is still in progress, so I can't give you my final note, but so far, our communication and cooperation is great!",
    location: "Bengaluru",
    role: "Verified Client",
  },
  {
    id: "g-rev-07",
    pageNumber: 7,
    authorName: "Hijas Haneefa",
    initials: "HH",
    rating: 5,
    relativeTime: "a year ago",
    text: "Thanks to entire team of Design Temptation interiors for interiors done in our new home. We are really happy with output. Definitely best decision we made by choosing Design Temptation Interior over Livspace and Others.We had great experience with their execution.",
    location: "Bengaluru",
    role: "Verified Homeowner",
  },
  {
    id: "g-rev-08",
    pageNumber: 8,
    authorName: "Anwar Sadiq",
    initials: "AS",
    rating: 5,
    relativeTime: "a year ago",
    text: "Thanks to entire team of Design Temptation interiors for interiors done in our new home. We are really happy with output. They do all end to end works for your home and guide you with selection of your like based on your budget. Definitely recommend for good quality interior work.",
    location: "Bengaluru",
    role: "Verified Homeowner",
  },
  {
    id: "g-rev-09",
    pageNumber: 9,
    authorName: "GILNA T PRAGITH",
    initials: "GP",
    rating: 5,
    relativeTime: "a year ago",
    text: "Design Temptation helped us create elegant, budget-friendly interiors for our home in Varthur, Bangalore. They accepted our ideas, guided us thoughtfully, and delivered a beautiful home. The team is cooperative, approachable, and always available. Highly recommend them without a second thought!",
    location: "Varthur, Bengaluru",
    role: "Verified Homeowner",
  },
  {
    id: "g-rev-10",
    pageNumber: 10,
    authorName: "Fahma Fahma",
    initials: "FF",
    rating: 5,
    relativeTime: "a year ago",
    text: "Great experience with Design Temptation, they did my bedroom design, it was a small project with less than 1.5 lakh, without any hesitation they took my project even it was small as per their scope. Thank you team for doing my project. And wish you luck for your future.",
    location: "Bengaluru",
    role: "Verified Client",
  },
  {
    id: "g-rev-11",
    pageNumber: 11,
    authorName: "Shaik Mujeebshah",
    initials: "SM",
    rating: 5,
    relativeTime: "8 months ago",
    text: "Thanks to Design Temptation to meet our requirements in very short time.",
    location: "Bengaluru",
    role: "Verified Client",
  },
];
