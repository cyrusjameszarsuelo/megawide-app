export const mockProfile = {
  // Profile Header
  profile_picture: null, // or image URL
  full_name: "Juan Dela Cruz",
  position: "Senior Software Engineer",
  department: "Information Technology",
  
  // About Tab
  about: {
    employee_id: "EMP-12345",
    nickname: "Juan",
    birthdate: "1990-05-15",
    gender: "Male",
    civil_status: "Married",
    phone_number: "+63 917 123 4567",
    blood_type: "O+",
    citizenship: "Filipino",
    birth_place: "Manila, Philippines",
    
    // Emergency Contact
    emergency_contact_name: "Maria Dela Cruz",
    relationship_to_employee: "Spouse",
    emergency_contact_number: "+63 917 765 4321",
    
    // Addresses
    current_address_street: "123 Main St, Brgy. Sample",
    current_address_city: "Quezon City",
    current_address_region: "NCR",
    current_address_zip_code: "1100",
    permanent_address_street: "456 Home Ave, Brgy. Hometown",
    permanent_address_city: "Manila",
    permanent_address_region: "NCR",
    permanent_address_zip_code: "1000",
    
    // Arrays
    interests: ["Reading", "Coding", "Basketball", "Travel"],
    skills: ["JavaScript", "React Native", "Leadership", "Communication"],
    
    educational_backgrounds: [
      {
        education_level: "Bachelor's Degree",
        school_attended: "University of the Philippines",
        degree_program_course: "BS Computer Science",
        academic_achievements: "Cum Laude",
        year_started: "2008",
        year_ended: "2012"
      }
    ],
    
    licenses_certifications: [
      {
        license_certification_name: "AWS Certified Solutions Architect",
        issuing_organization: "Amazon Web Services",
        license_certification_number: "AWS-123456",
        date_issued: "2020-06-15",
        date_of_expiration: "2023-06-15",
        non_expiring: false
      }
    ],
    
    megawide_work_experience: {
      job_title: "Senior Software Engineer",
      department: "Information Technology",
      unit: "Application Development",
      job_level: "Senior Level",
      employment_status: "Regular",
      current_role_start_date: "2020-01-15",
      is_current: true,
      previous_assignments: [
        {
          position: "Software Engineer",
          department: "IT",
          start_date: "2018-03-01",
          end_date: "2019-12-31"
        }
      ]
    },
    
    previous_work_experiences: [
      {
        company_name: "TechCorp Inc.",
        job_title: "Junior Developer",
        location: "Makati City",
        start_date: "2015-07-01",
        end_date: "2017-12-31",
        responsibilities: "Developed web applications"
      }
    ],
    
    technical_proficiencies: [
      { tool_technology: "React Native", proficiency_level: "Expert" },
      { tool_technology: "Node.js", proficiency_level: "Advanced" },
      { tool_technology: "Python", proficiency_level: "Intermediate" }
    ],
    
    language_proficiencies: [
      { language: "English", proficiency_level: "Fluent" },
      { language: "Filipino", proficiency_level: "Native" }
    ]
  },
  
  // Job Profile Tab
  job_profile: {
    position: "Senior Software Engineer",
    department: "Information Technology",
    level: "Senior Level",
    reporting_to: { name: "John Manager" },
    job_purpose: "Lead development of mobile applications and mentor junior developers to ensure high-quality code delivery and continuous improvement of the development team.",
    
    job_descriptions: [
      {
        kra_number: 1,
        title: "Mobile Application Development",
        description: "Develop and maintain mobile applications using React Native framework ensuring high performance and user experience",
        outputs: ["Working mobile app", "Code reviews", "Technical documentation"],
        indicators: ["App performance metrics", "Code quality score", "User satisfaction rating"]
      },
      {
        kra_number: 2,
        title: "Team Leadership",
        description: "Mentor junior developers and lead technical discussions to improve team capability",
        outputs: ["Training sessions", "Technical documentation", "Code review feedback"],
        indicators: ["Team productivity improvement", "Code quality improvement", "Skill development progress"]
      },
      {
        kra_number: 3,
        title: "Technical Innovation",
        description: "Research and implement new technologies and best practices to improve development efficiency",
        outputs: ["Technology recommendations", "POC implementations", "Process improvements"],
        indicators: ["Development time reduction", "Code reusability", "Technical debt reduction"]
      }
    ],
    
    job_performance_standards: [
      "Deliver high-quality code within timeline",
      "Maintain 90% unit test coverage",
      "Complete all assigned tasks on time",
      "Mentor at least 2 junior developers per quarter",
      "Conduct weekly code reviews"
    ],
    
    job_specifications: {
      education: "Bachelor's degree in Computer Science or related field",
      experience: "5+ years in software development",
      technical_skills: ["React Native", "JavaScript", "Git", "CI/CD", "Mobile App Development"],
      behavioral_competencies: ["Leadership", "Communication", "Problem-solving", "Teamwork"]
    },
    
    reporting_relationships: {
      direct_reports: ["Alice Developer", "Bob Junior"],
      indirect_reports: ["Charlie Intern"],
      matrix_reports: []
    },
    
    levels_of_authority: [
      "Approve code merges up to major releases",
      "Technical decisions within the team",
      "Budget approval up to PHP 50,000",
      "Approve leave requests for direct reports"
    ]
  },
  
  // Performance Management Tab
  performance: {
    overall_rating: 4.3,
    rating_description: "Exceeds Expectations",
    performance_period: "2024",
    
    performance_areas: [
      {
        performance_area: "Individual Objectives & Deliverables",
        weight: "80%",
        actual_rating: "4.5",
        calculated_rating: "3.6",
        calibrated_rating: "4.3",
        objectives: [
          {
            description: "Complete Mobile App Project",
            weight: "40%",
            actual_rating: "5.0",
            calculated_rating: "2.0",
            calibrated_rating: "4.5"
          },
          {
            description: "Code Review and Quality Assurance",
            weight: "40%",
            actual_rating: "4.0",
            calculated_rating: "1.6",
            calibrated_rating: "4.0"
          }
        ]
      },
      {
        performance_area: "Competencies & Values",
        weight: "20%",
        actual_rating: "4.0",
        calculated_rating: "0.8",
        calibrated_rating: "4.0",
        objectives: [
          {
            description: "Demonstrate leadership and teamwork",
            weight: "20%",
            actual_rating: "4.0",
            calculated_rating: "0.8",
            calibrated_rating: "4.0"
          }
        ]
      }
    ]
  },
  
  // Team Members
  team_members: [
    {
      id: 1,
      name: "Alice Developer",
      position: "Software Engineer",
      avatar: null
    },
    {
      id: 2,
      name: "Bob Junior",
      position: "Junior Developer",
      avatar: null
    }
  ],
  
  indirect_reports: [
    {
      id: 3,
      name: "Charlie Intern",
      position: "Intern",
      avatar: null
    }
  ]
};
