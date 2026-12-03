import type { Profile } from "./types";

export const PROFILE: Profile = {
  name: "Pawee Indulakshana",
  roleLine: "AI Solution · Web Dev · Automation · Bangkok",
  location: "Saochingcha, Bangkok",
  email: "p.indulakshana@gmail.com",
  phone: "065-454-9633",
  github: "https://github.com/snui1s",
  openToWork: false,
  bio: "I'm a big believer in AI-augmented development. I use AI as a speed booster for the coding, so I can focus on my real goal: becoming a problem solver and, one day, a product manager who can build the product they have in mind. All my projects are open source. Feel free to use them or build something even better.",
  quote: { before: "I let AI do the typing so I can ", emphasis: "focus on the problem." },
  photo: "/profilepic2.jpg",
  education: [
    { school: "King Mongkut's University of Technology North Bangkok (KMUTNB)", period: "2022 – 2026", detail: "B.Sc. Information Technology · GPA 3.80" },
    { school: "Samutsakorn Technical College", period: "2019 – 2022", detail: "Vocational Certificate in Electronics · GPA 3.50" },
  ],
  studyProjects: [
    { title: "Real-Time Detection of Chickens and Eggs", period: "2025", detail: "YOLOv11 model with 93% accuracy, trained on 6,000+ custom-annotated images." },
    { title: "Defective Tire Classification", period: "2024", detail: "Fine-tuned MobileNetV2 reaching 90% accuracy for manufacturing quality control." },
    { title: "Movie Review Web App", period: "2024", detail: "Node.js, Express and SQLite app with an admin dashboard and favourites." },
  ],
};
