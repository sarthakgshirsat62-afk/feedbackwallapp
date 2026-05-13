const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'db', 'feedback.db');
const SCHEMA_PATH = path.join(__dirname, 'db', 'schema.sql');

const db = new DatabaseSync(DB_PATH);
db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8'));

const entries = [
  {
    author: 'Aanya Singh',
    content: 'Progressing well in Azure Cloud and REST APIs. Strong grasp of Terraform & CI/CD. Focus areas: multi-region resilience, observability frameworks, and high-availability architecture.',
  },
  {
    author: 'Alex Carter',
    content: 'Advancing in AWS Fundamentals and microservices. Solid Docker & Kubernetes knowledge. Next: CI/CD orchestration, observability pipelines, and cloud-native security controls.',
  },
  {
    author: 'Anika Desai',
    content: 'Solid Data Engineering skills with SQL optimization expertise. Growing in ETL pipelines and BigQuery. Recommended: Distributed Systems and Advanced Python Automation.',
  },
  {
    author: 'Arjun Mehta',
    content: 'Strong Data Engineering fundamentals and SQL optimization skills. Progressing in ETL pipelines and BigQuery. Focus: observability, debugging, and end-to-end cloud-native apps.',
  },
  {
    author: 'Benjamin Scott',
    content: 'Growing in Azure Cloud and REST API development. Solid Terraform and CI/CD workflow understanding. Next focus: resilient architecture design, monitoring dashboards, and cloud security.',
  },
  {
    author: 'Daniel Harris',
    content: 'Excels in Cloud Security with strong IAM expertise. Advancing in Encryption and Zero Trust models. Recommended: Secure API Design, compliance practices, and incident management.',
  },
  {
    author: 'Ethan Walker',
    content: 'Strong Google Cloud Platform knowledge with Python automation skills. Building expertise in Cloud Functions and Monitoring. Next: Kubernetes administration and Infrastructure as Code.',
  },
  {
    author: 'Isabella Clark',
    content: 'Advancing in Google Cloud Platform with Python automation experience. Growing in Cloud Functions and Monitoring. Focus: architecture documentation and security best practices.',
  },
  {
    author: 'Kavya Nair',
    content: 'Solid Cloud Security understanding with strong IAM skills. Advancing in Encryption and Zero Trust architecture. Recommended: Secure API Design and cloud governance courses.',
  },
  {
    author: 'Liam Foster',
    content: 'Progressing well in AWS Fundamentals and microservices architecture. Growing expertise in Docker and Kubernetes. Next steps: advanced CI/CD orchestration and reliability engineering.',
  },
  {
    author: 'Lucas Turner',
    content: 'Strong Cloud Security fundamentals with IAM and Encryption focus. Building Zero Trust knowledge. Recommended: observability pipelines, cloud-native security, and incident management.',
  },
  {
    author: 'Mason Cooper',
    content: 'Growing in Data Engineering with SQL optimization skills. Exploring ETL pipelines and BigQuery. Focus: end-to-end cloud-native application development and debugging practices.',
  },
  {
    author: 'Neha Kapoor',
    content: 'Positive progress in Data Engineering and SQL optimization. Building expertise in ETL pipelines and BigQuery. Recommended: Distributed Systems and Advanced Python Automation workflows.',
  },
  {
    author: 'Noah Mitchell',
    content: 'Advancing in Google Cloud Platform with strong Python automation skills. Growing in Cloud Functions and Monitoring. Next focus: Kubernetes administration and Terraform IaC.',
  },
  {
    author: 'Olivia Bennett',
    content: 'Strong AWS Fundamentals knowledge with solid microservices experience. Progressing in Docker and Kubernetes. Focus: scalable cloud-native apps, security controls, and CI/CD pipelines.',
  },
  {
    author: 'Priya Sharma',
    content: 'Demonstrates growing Azure Cloud expertise and REST API skills. Solid Terraform and CI/CD knowledge. Recommended: Advanced Cloud Architecture and Secure API Design courses.',
  },
  {
    author: 'Rahul Verma',
    content: 'Progressing in Azure Cloud and REST API development. Building skills in Terraform and CI/CD. Next steps: multi-region design, observability frameworks, and cloud-native security.',
  },
  {
    author: 'Riya Patel',
    content: 'Solid AWS Fundamentals understanding with strong microservices skills. Advancing in Docker and Kubernetes. Focus: CI/CD orchestration, monitoring systems, and cloud compliance.',
  },
  {
    author: 'Sophia Reed',
    content: 'Excels in Cloud Security with IAM and Encryption expertise. Building Zero Trust architecture knowledge. Recommended: Secure API Design, compliance practices, and incident management.',
  },
  {
    author: 'Zara Khan',
    content: 'Advancing in Google Cloud Platform with Python automation experience. Growing in Cloud Functions and Monitoring. Next: Kubernetes, IaC with Terraform, and cloud governance practices.',
  },
];

const insert = db.prepare(
  'INSERT INTO feedbacks (content, author) VALUES (?, ?)'
);

let count = 0;
for (const { author, content } of entries) {
  insert.run(content, author);
  count++;
  console.log(`Inserted: ${author}`);
}

console.log(`\nDone — ${count} records seeded.`);
db.close();
