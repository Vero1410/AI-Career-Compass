/**
 * Learning Roadmap Component
 * Displays structured learning path with timeline
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import '../../styles/Roadmap.css';

const ROADMAP_SKILL_CONFIG = {
  javascript: { career: 'Software Engineer', defaultLevel: 'beginner' },
  python: { career: 'Data Scientist', defaultLevel: 'beginner' },
  react: { career: 'Frontend Developer', defaultLevel: 'intermediate' },
  datascience: { career: 'Data Scientist', defaultLevel: 'intermediate' }
};

export const Roadmap = ({ onClose = null }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [selectedCareer, setSelectedCareer] = useState('');
  const [selectedSkillLevel, setSelectedSkillLevel] = useState('beginner');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [completionStatus, setCompletionStatus] = useState({});
  const [currentSkill, setCurrentSkill] = useState(null);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [suggestedRoadmap, setSuggestedRoadmap] = useState(null);
  const [useSuggestion, setUseSuggestion] = useState(false);

  const getLatestAssessmentResult = () => {
    try {
      const assessmentResults = localStorage.getItem('assessment_results');
      if (!assessmentResults) return null;
      const results = JSON.parse(assessmentResults);
      if (!results || Object.keys(results).length === 0) return null;
      
      // Get the most recent assessment result
      const latestKey = Object.keys(results)[Object.keys(results).length - 1];
      const latestResult = results[latestKey];
      
      return {
        ...latestResult,
        skillKey: latestKey,
        levelLower: (latestResult.level || 'beginner').toLowerCase()
      };
    } catch (err) {
      console.warn('Failed to parse assessment results:', err);
      return null;
    }
  };

  const createSuggestedRoadmap = (assessment) => {
    if (!assessment) return;
    
    const levelLower = assessment.levelLower || (assessment.level || 'beginner').toLowerCase();
    const careerMap = ROADMAP_SKILL_CONFIG[assessment.skillKey];
    const suggestedCareer = careerMap?.career || 'Software Engineer';
    
    setSuggestedRoadmap({
      career: suggestedCareer,
      level: levelLower,
      score: assessment.score,
      skillKey: assessment.skillKey,
      emoji: assessment.score >= 80 ? '🔴' : assessment.score >= 50 ? '🟡' : '🟢'
    });
  };

  const handleAcceptSuggestion = () => {
    if (suggestedRoadmap) {
      setSelectedCareer(suggestedRoadmap.career);
      setSelectedSkillLevel(suggestedRoadmap.level);
      setUseSuggestion(true);
    }
  };

  const careers = [
    'Software Engineer',
    'Data Scientist',
    'DevOps Engineer',
    'Product Manager',
    'UX/UI Designer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Machine Learning Engineer',
    'Cybersecurity Analyst',
    'Cloud Architect',
    'Mobile App Developer',
  ];

  const RenderResource = ({ resource }) => {
    // Handle object format with platform info
    if (typeof resource === 'object' && resource !== null) {
      const { title, url, platform, type } = resource;
      let icon = '🔗';
      
      if (type === 'youtube' || platform === 'youtube') {
        icon = '🎥';
      } else if (platform === 'udemy') {
        icon = '📚';
      } else if (platform === 'coursera') {
        icon = '🎓';
      } else if (platform === 'github') {
        icon = '💻';
      } else if (platform === 'documentation') {
        icon = '📖';
      }
      
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="resource-link" title={title}>
          {icon} {title}
        </a>
      );
    }

    // Handle string URLs  
    if (typeof resource === 'string' && isValidUrl(resource)) {
      const urlObj = new URL(resource);
      let displayText = resource;
      
      if (resource.includes('youtube.com') || resource.includes('youtu.be')) {
        displayText = '🎥 YouTube Tutorial';
      } else if (resource.includes('udemy.com')) {
        displayText = '📚 Udemy Course';
      } else if (resource.includes('github.com')) {
        displayText = '💻 GitHub Repository';
      } else if (resource.includes('coursera.org')) {
        displayText = '🎓 Coursera Course';
      } else if (resource.includes('linkedin.com')) {
        displayText = '🔗 LinkedIn Learning';
      } else {
        const domain = urlObj.hostname.replace('www.', '');
        displayText = `🔗 ${domain}`;
      }
      
      return (
        <a href={resource} target="_blank" rel="noopener noreferrer" className="resource-link">
          {displayText}
        </a>
      );
    }
    
    // Plain text
    return <span>{resource}</span>;
  };

  const getCareerResources = (career, level, phase) => {
    const resourcesMap = {
      'Software Engineer': {
        beginner: {
          short_term: [
            [
              { title: 'JavaScript Basics Complete', url: 'https://www.youtube.com/watch?v=PkZNo7MFNFg', platform: 'youtube', type: 'youtube' },
              { title: 'Codecademy JavaScript', url: 'https://codecademy.com/learn/learn-javascript', platform: 'codecademy' },
              { title: 'MDN Web Documentation', url: 'https://developer.mozilla.org/', platform: 'documentation' },
              { title: 'LeetCode Easy Problems', url: 'https://leetcode.com/problemset/all/?difficulty=EASY', platform: 'leetcode' }
            ],
            [
              { title: 'Frontend Mentor Projects', url: 'https://www.frontendmentor.io/', platform: 'frontend-mentor' },
              { title: 'GitHub Learning Lab', url: 'https://lab.github.com/', platform: 'github' },
              { title: 'CSS Tricks Guide', url: 'https://css-tricks.com/', platform: 'documentation' },
              { title: 'Dev.to Articles & Community', url: 'https://dev.to/', platform: 'community' }
            ]
          ],
          mid_term: [
            [
              { title: 'Complete JavaScript Course 2024', url: 'https://www.youtube.com/watch?v=8aGhZQkoFbQ', platform: 'youtube', type: 'youtube' },
              { title: 'JavaScript.info Interactive Tutorial', url: 'https://javascript.info/', platform: 'documentation' },
              { title: 'Eloquent JavaScript Book', url: 'https://eloquentjavascript.net/', platform: 'book' },
              { title: 'Traversy Media JavaScript', url: 'https://www.youtube.com/c/TraversyMedia', platform: 'youtube' }
            ]
          ],
          long_term: [
            [
              { title: 'Create Real GitHub Projects', url: 'https://github.com/', platform: 'github' },
              { title: 'Stack Overflow Community Help', url: 'https://stackoverflow.com/', platform: 'community' },
              { title: 'Publish on Dev.to', url: 'https://dev.to/new', platform: 'community' },
              { title: 'Open Source Contributions', url: 'https://www.firsttimersonly.com/', platform: 'community' }
            ]
          ]
        },
        intermediate: {
          short_term: [
            [
              { title: 'Advanced React & Redux Master', url: 'https://www.udemy.com/course/react-redux/', platform: 'udemy' },
              { title: 'React Official Docs', url: 'https://react.dev/', platform: 'documentation' },
              { title: 'React Deep Dive Course', url: 'https://www.youtube.com/watch?v=bMknfKXIFA8', platform: 'youtube', type: 'youtube' },
              { title: 'egghead.io React Lessons', url: 'https://egghead.io/topics/react', platform: 'egghead' }
            ],
            [
              { title: 'Node.js Documentation', url: 'https://nodejs.org/en/docs/', platform: 'documentation' },
              { title: 'Express.js Complete Guide', url: 'https://expressjs.com/', platform: 'documentation' },
              { title: 'MongoDB University Courses', url: 'https://university.mongodb.com/', platform: 'mongodb' },
              { title: 'Complete MERN Stack Course', url: 'https://www.udemy.com/course/mern-stack/', platform: 'udemy' }
            ]
          ],
          mid_term: [
            [
              { title: 'System Design Fundamentals', url: 'https://www.youtube.com/watch?v=UzLMhqrvT-k', platform: 'youtube', type: 'youtube' },
              { title: 'Grokking System Design Interview', url: 'https://www.educative.io/courses/grokking-system-design-interview', platform: 'educative' },
              { title: 'ByteByteGo Channel', url: 'https://www.youtube.com/c/ByteByteGo', platform: 'youtube' },
              { title: 'Architecture Patterns & SOLID', url: 'https://martinfowler.com/architecture/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'AWS Free Tier & EC2', url: 'https://aws.amazon.com/free/', platform: 'aws' },
              { title: 'Docker Complete Guide', url: 'https://docs.docker.com/', platform: 'documentation' },
              { title: 'Kubernetes Learning Path', url: 'https://kubernetes.io/docs/tutorials/', platform: 'documentation' },
              { title: 'GitHub Actions CI/CD', url: 'https://docs.github.com/en/actions', platform: 'documentation' }
            ]
          ]
        },
        expert: {
          short_term: [
            [
              { title: 'Designing Data-Intensive Apps', url: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/', platform: 'book' },
              { title: 'ByteByteGo System Design Masterclass', url: 'https://www.youtube.com/c/ByteByteGo', platform: 'youtube' },
              { title: 'System Expert Platform', url: 'https://www.systemexpert.io/', platform: 'educative' },
              { title: 'High Scalability Blog', url: 'http://highscalability.com/', platform: 'documentation' }
            ],
            [
              { title: 'AWS Solutions Architect Certification', url: 'https://www.aws.training/', platform: 'aws' },
              { title: 'Kubernetes Deep Dive', url: 'https://www.youtube.com/watch?v=u8aYmnqJl-I', platform: 'youtube', type: 'youtube' },
              { title: 'Cloud Architecture Patterns', url: 'https://docs.microsoft.com/en-us/azure/architecture/patterns/', platform: 'documentation' },
              { title: 'Terraform Infrastructure Automation', url: 'https://www.terraform.io/docs', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Advanced Algorithms (MIT OpenCourseWare)', url: 'https://ocw.mit.edu/courses/6-046j-design-of-computer-algorithms-spring-2015/', platform: 'mit-ocw' },
              { title: 'Performance Optimization Guide', url: 'https://web.dev/performance/', platform: 'documentation' },
              { title: 'CDN & Edge Computing Strategy', url: 'https://www.cloudflare.com/learning/', platform: 'documentation' },
              { title: 'Microservices Patterns & Design', url: 'https://microservices.io/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Start Technology Blog', url: 'https://www.hashnode.com/', platform: 'community' },
              { title: 'KubeCon & Cloud Conferences', url: 'https://www.cncf.io/events/kubecon/', platform: 'conference' },
              { title: 'Open Source Framework Leadership', url: 'https://github.com/explore', platform: 'github' },
              { title: 'Architecture Decision Records', url: 'https://adr.github.io/', platform: 'documentation' }
            ]
          ]
        }
      },
      'Data Scientist': {
        beginner: {
          short_term: [
            [
              { title: 'Python for Data Science Complete', url: 'https://www.youtube.com/watch?v=LHBE6Q9XlzI', platform: 'youtube', type: 'youtube' },
              { title: 'DataCamp Interactive Courses', url: 'https://datacamp.com/', platform: 'datacamp' },
              { title: 'Kaggle Learn Micro-Courses', url: 'https://kaggle.com/learn/', platform: 'kaggle' },
              { title: 'NumPy & Pandas Official Docs', url: 'https://numpy.org/', platform: 'documentation' }
            ],
            [
              { title: 'Statistics Fundamentals', url: 'https://www.youtube.com/watch?v=xxpc-HPKN28', platform: 'youtube', type: 'youtube' },
              { title: 'Khan Academy Statistics', url: 'https://www.khanacademy.org/math/statistics-probability', platform: 'khan-academy' },
              { title: 'Andrew Ng Statistics Course', url: 'https://www.coursera.org/courses?query=andrew%20ng%20statistics', platform: 'coursera' },
              { title: '3Blue1Brown Probability Series', url: 'https://www.youtube.com/c/3Blue1Brown', platform: 'youtube' }
            ]
          ],
          mid_term: [
            [
              { title: 'Kaggle Getting Started', url: 'https://kaggle.com/getting-started', platform: 'kaggle' },
              { title: 'Fast.ai Practical Deep Learning', url: 'https://www.fast.ai/', platform: 'fast-ai' },
              { title: 'Jeremy Howard Deep Learning Talks', url: 'https://www.youtube.com/c/jeremyhoward', platform: 'youtube' },
              { title: 'Coursera Machine Learning by Andrew Ng', url: 'https://www.coursera.org/learn/machine-learning', platform: 'coursera' }
            ]
          ],
          long_term: [
            [
              { title: 'Kaggle Datasets & Competitions', url: 'https://kaggle.com/datasets', platform: 'kaggle' },
              { title: 'Medium Data Science Blog', url: 'https://medium.com/tag/data-science', platform: 'medium' },
              { title: 'Build GitHub ML Portfolio', url: 'https://github.com/topics/machine-learning', platform: 'github' },
              { title: 'End-to-End Data Projects', url: 'https://github.com/explore', platform: 'github' }
            ]
          ]
        },
        intermediate: {
          short_term: [
            [
              { title: 'Fast.ai Deep Learning Course', url: 'https://course.fast.ai/', platform: 'fast-ai' },
              { title: 'Josh Starmer StatQuest Channel', url: 'https://www.youtube.com/c/joshstarmer', platform: 'youtube' },
              { title: 'TensorFlow Official Documentation', url: 'https://tensorflow.org/', platform: 'documentation' },
              { title: '3Blue1Brown Neural Networks Primer', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_LFPM5gQu', platform: 'youtube' }
            ],
            [
              { title: 'Hugging Face Transformers Guide', url: 'https://huggingface.co/', platform: 'documentation' },
              { title: 'NLP Course huggingface.co', url: 'https://huggingface.co/course', platform: 'documentation' },
              { title: 'Yannic Kilcher Research Discussions', url: 'https://www.youtube.com/c/YannicKilcher', platform: 'youtube' },
              { title: 'ArXiv Research Papers', url: 'https://arxiv.org/', platform: 'arxiv' }
            ]
          ],
          mid_term: [
            [
              { title: 'MLOps.community Learning', url: 'https://mlops.community/', platform: 'community' },
              { title: 'Made With ML MLOps Platform', url: 'https://madewithml.com/', platform: 'course' },
              { title: 'Full Stack Deep Learning Course', url: 'https://www.youtube.com/c/FullStackDeepLearning', platform: 'youtube' },
              { title: 'Docker for ML & Data Science', url: 'https://docs.docker.com/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Implement Research Papers', url: 'https://github.com/papers-we-love/papers-we-love', platform: 'github' },
              { title: 'Kaggle Grandmaster Discussions', url: 'https://kaggle.com/discussion', platform: 'kaggle' },
              { title: 'Contribute to Open Source ML', url: 'https://github.com/topics/machine-learning', platform: 'github' },
              { title: 'Technical Blog Writing', url: 'https://medium.com/', platform: 'medium' }
            ]
          ]
        },
        expert: {
          short_term: [
            [
              { title: 'ArXiv.org Latest Papers', url: 'https://arxiv.org/list/cs.LG/recent', platform: 'arxiv' },
              { title: 'Two Minute Papers Research Summaries', url: 'https://www.youtube.com/c/TwoMinutePapers', platform: 'youtube' },
              { title: 'OpenAI & DeepMind Research Blogs', url: 'https://openai.com/research', platform: 'research' },
              { title: 'NeurIPS Conference Papers', url: 'https://neurips.cc/', platform: 'conference' }
            ],
            [
              { title: 'Distributed ML Frameworks', url: 'https://spark.apache.org/mllib/', platform: 'documentation' },
              { title: 'Apache Spark MLlib Guide', url: 'https://spark.apache.org/docs/latest/ml-guide.html', platform: 'documentation' },
              { title: 'Ray Distributed Computing', url: 'https://www.ray.io/', platform: 'documentation' },
              { title: 'GPU Optimization Guides', url: 'https://docs.nvidia.com/cuda/cuda-runtime-api/index.html', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Academic Journals (Nature, Science)', url: 'https://www.nature.com/articles/d41586-023-03723-w', platform: 'journal' },
              { title: 'Industry ML Summit Talks', url: 'https://www.youtube.com/results?search_query=NeurIPS+keynote', platform: 'youtube' },
              { title: 'Research Group Publications', url: 'https://github.com/cbmm', platform: 'github' },
              { title: 'Patent Databases (Google Patents)', url: 'https://patents.google.com/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Publish Research Papers', url: 'https://submit.micc.unifi.it/toc/neurips', platform: 'journal' },
              { title: 'Keynote Speaking Opportunities', url: 'https://www.youtube.com/results?search_query=AI+conferences+2024', platform: 'youtube' },
              { title: 'Lead ML Research Team', url: 'https://github.com/topics/research', platform: 'github' },
              { title: 'Contribute to AI Ethics', url: 'https://www.partnershiponai.org/', platform: 'organization' }
            ]
          ]
        }
      },
      'Frontend Developer': {
        beginner: {
          short_term: [
            [
              { title: 'freeCodeCamp Responsive Web Design', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', platform: 'freecodecamp' },
              { title: 'Codecademy HTML & CSS', url: 'https://codecademy.com/learn/learn-html-css', platform: 'codecademy' },
              { title: 'MDN Web Documentation', url: 'https://developer.mozilla.org/', platform: 'documentation' },
              { title: 'CSS-Tricks Complete Guide', url: 'https://css-tricks.com/', platform: 'documentation' }
            ],
            [
              { title: 'Frontend Mentor Challenges', url: 'https://www.frontendmentor.io/', platform: 'frontend-mentor' },
              { title: 'Codepen.io Examples & Inspiration', url: 'https://codepen.io/', platform: 'community' },
              { title: 'Traversy Media Web Design', url: 'https://www.youtube.com/c/TraversyMedia', platform: 'youtube' },
              { title: 'W3Schools HTML/CSS Reference', url: 'https://www.w3schools.com/', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'freeCodeCamp JavaScript', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', platform: 'freecodecamp' },
              { title: 'Complete JavaScript Course', url: 'https://www.youtube.com/watch?v=PkZNo7MFNFg', platform: 'youtube', type: 'youtube' },
              { title: 'The Net Ninja JavaScript Series', url: 'https://www.youtube.com/c/TheNetNinja', platform: 'youtube' },
              { title: 'JavaScript.info Interactive Tutorial', url: 'https://javascript.info/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Build GitHub Portfolio Projects', url: 'https://github.com/', platform: 'github' },
              { title: 'Dev.to Developer Community', url: 'https://dev.to/', platform: 'community' },
              { title: 'Frontend Mentor Paid Projects', url: 'https://www.frontendmentor.io/pro', platform: 'frontend-mentor' },
              { title: 'Deploy Personal Portfolio Site', url: 'https://vercel.com/', platform: 'vercel' }
            ]
          ]
        },
        intermediate: {
          short_term: [
            [
              { title: 'React Official Documentation', url: 'https://react.dev/', platform: 'documentation' },
              { title: 'React Fundamentals Complete Course', url: 'https://www.youtube.com/watch?v=bMknfKXIFA8', platform: 'youtube', type: 'youtube' },
              { title: 'Scrimba Interactive React Course', url: 'https://scrimba.com/learn/learnreact', platform: 'scrimba' },
              { title: 'egghead.io React Lessons', url: 'https://egghead.io/topics/react', platform: 'egghead' }
            ],
            [
              { title: 'CSS-Tricks Advanced Articles', url: 'https://css-tricks.com/archives/', platform: 'documentation' },
              { title: 'Kevin Powell CSS Mastery', url: 'https://www.youtube.com/c/KevinPowell', platform: 'youtube' },
              { title: 'Tailwind CSS Official Documentation', url: 'https://tailwindcss.com/docs', platform: 'documentation' },
              { title: 'Emotion & Styled Components', url: 'https://emotion.sh/docs/introduction', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Next.js Official Documentation', url: 'https://nextjs.org/docs', platform: 'documentation' },
              { title: 'Vercel Next.js Tutorials', url: 'https://vercel.com/guides', platform: 'documentation' },
              { title: 'Vue.js or Svelte Docs (Alt Frameworks)', url: 'https://vuejs.org/', platform: 'documentation' },
              { title: 'Redux State Management Guide', url: 'https://redux.js.org/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Web Performance Optimization', url: 'https://web.dev/performance/', platform: 'documentation' },
              { title: 'Google Lighthouse Audits', url: 'https://developers.google.com/web/tools/lighthouse', platform: 'documentation' },
              { title: 'WCAG Accessibility Guidelines', url: 'https://www.w3.org/WAI/WCAG21/quickref/', platform: 'documentation' },
              { title: 'React Conference Talks', url: 'https://www.youtube.com/results?search_query=ReactConf+talks', platform: 'youtube' }
            ]
          ]
        },
        expert: {
          short_term: [
            [
              { title: 'Advanced React Patterns', url: 'https://www.youtube.com/watch?v=f2mMOiCSYTA', platform: 'youtube', type: 'youtube' },
              { title: 'Egghead.io Expert React Courses', url: 'https://egghead.io/courses?topic=react&level=advanced', platform: 'egghead' },
              { title: 'Compound Components Pattern', url: 'https://github.com/chakra-ui/chakra-ui', platform: 'github' },
              { title: 'Building Custom Hooks Libraries', url: 'https://www.youtube.com/results?search_query=custom+hooks+library', platform: 'youtube' }
            ],
            [
              { title: 'React Testing Library Docs', url: 'https://testing-library.com/docs/react-testing-library/intro/', platform: 'documentation' },
              { title: 'Jest Testing Framework', url: 'https://jestjs.io/', platform: 'documentation' },
              { title: 'Cypress E2E Testing Framework', url: 'https://www.cypress.io/', platform: 'documentation' },
              { title: 'Chrome DevTools Performance', url: 'https://developer.chrome.com/docs/devtools/', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Micro Frontends Architecture', url: 'https://micro-frontends.org/', platform: 'documentation' },
              { title: 'Design System Creation', url: 'https://www.youtube.com/watch?v=jHmNxwYL39o', platform: 'youtube', type: 'youtube' },
              { title: 'Storybook Component Library', url: 'https://storybook.js.org/', platform: 'documentation' },
              { title: 'Bundle Optimization Strategies', url: 'https://webpack.js.org/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Start Technology Blog', url: 'https://www.hashnode.com/', platform: 'community' },
              { title: 'React Core Team Contributions', url: 'https://github.com/facebook/react', platform: 'github' },
              { title: 'Speaking at ReactConf', url: 'https://conf.react.dev/', platform: 'conference' },
              { title: 'Lead Design Systems Initiative', url: 'https://www.designsystems.com/', platform: 'documentation' }
            ]
          ]
        }
      },
      'DevOps Engineer': {
        beginner: {
          short_term: [
            [
              { title: 'Linux Academy Basics', url: 'https://www.linuxacademy.com/', platform: 'linuxacademy' },
              { title: 'Linux Journey Channel', url: 'https://www.youtube.com/c/LinuxJourney', platform: 'youtube' },
              { title: 'Ubuntu Official Documentation', url: 'https://ubuntu.com/server/docs', platform: 'documentation' },
              { title: 'Linux Command Line Book', url: 'https://linuxcommand.org/', platform: 'book' }
            ],
            [
              { title: 'Pro Git Book (Free)', url: 'https://git-scm.com/book/en/v2', platform: 'book' },
              { title: 'GitHub Learning Lab', url: 'https://lab.github.com/', platform: 'github' },
              { title: 'Udemy Complete Git Course', url: 'https://www.udemy.com/course/git-complete/', platform: 'udemy' },
              { title: 'Atlassian Git Tutorials', url: 'https://www.atlassian.com/git/tutorials', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Docker Official Documentation', url: 'https://docs.docker.com/', platform: 'documentation' },
              { title: 'Docker Complete Tutorial', url: 'https://www.youtube.com/watch?v=fqMOX6JJhGo', platform: 'youtube', type: 'youtube' },
              { title: 'Docker for Beginners Course', url: 'https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/', platform: 'udemy' },
              { title: 'Play with Docker Platform', url: 'https://www.docker.com/play-with-docker', platform: 'docker' }
            ]
          ],
          long_term: [
            [
              { title: 'GitHub Actions Documentation', url: 'https://docs.github.com/en/actions', platform: 'documentation' },
              { title: 'CircleCI Documentation', url: 'https://circleci.com/docs/', platform: 'documentation' },
              { title: 'Jenkins CI/CD Tutorials', url: 'https://www.jenkins.io/doc/', platform: 'documentation' },
              { title: 'Build Real CI/CD Pipelines', url: 'https://github.com/topics/ci-cd', platform: 'github' }
            ]
          ]
        },
        intermediate: {
          short_term: [
            [
              { title: 'Kubernetes Official Documentation', url: 'https://kubernetes.io/docs/', platform: 'documentation' },
              { title: 'Kubernetes Interactive Tutorials', url: 'https://kubernetes.io/docs/tutorials/', platform: 'documentation' },
              { title: 'Kubesimplify YouTube Channel', url: 'https://www.youtube.com/c/Kubesimplify', platform: 'youtube' },
              { title: 'Linux Foundation Kubernetes Academy', url: 'https://training.linuxfoundation.org/', platform: 'linuxfoundation' }
            ],
            [
              { title: 'Terraform Official Documentation', url: 'https://www.terraform.io/docs', platform: 'documentation' },
              { title: 'Terraform Complete Course', url: 'https://www.udemy.com/course/terraform-up-running/', platform: 'udemy' },
              { title: 'AWS Free Tier Platform', url: 'https://aws.amazon.com/free/', platform: 'aws' },
              { title: 'Terraform Registry Modules', url: 'https://registry.terraform.io/', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Prometheus Monitoring Docs', url: 'https://prometheus.io/docs/', platform: 'documentation' },
              { title: 'Grafana Visualization Guide', url: 'https://grafana.com/docs/', platform: 'documentation' },
              { title: 'ELK Stack (Elasticsearch)', url: 'https://www.elastic.co/guide/index.html', platform: 'documentation' },
              { title: 'DevOps Tutorials & Tools', url: 'https://www.youtube.com/results?search_query=devops+tutorials', platform: 'youtube' }
            ],
            [
              { title: 'Linux Security Hardening', url: 'https://www.youtube.com/watch?v=K-Qo8qAQh-8', platform: 'youtube', type: 'youtube' },
              { title: 'OWASP Top 10 Guidelines', url: 'https://owasp.org/www-project-top-ten/', platform: 'documentation' },
              { title: 'SSL/TLS Deep Dive', url: 'https://www.youtube.com/watch?v=8RfqQI8m6q4', platform: 'youtube', type: 'youtube' },
              { title: 'Network Security Fundamentals', url: 'https://www.coursera.org/learn/network-security', platform: 'coursera' }
            ]
          ],
          long_term: [
            [
              { title: 'AWS Solutions Architect Certification', url: 'https://aws.amazon.com/certification/', platform: 'aws' },
              { title: 'Kubernetes Advanced Patterns', url: 'https://www.youtube.com/watch?v=u8aYmnqJl-I', platform: 'youtube', type: 'youtube' },
              { title: 'Infrastructure as Code Best Practices', url: 'https://www.terraform.io/docs/cloud/guides/recommended-practices.html', platform: 'documentation' },
              { title: 'GitOps Workflows Guide', url: 'https://www.gitops.tech/', platform: 'documentation' }
            ]
          ]
        },
        expert: {
          short_term: [
            [
              { title: 'Google SRE Book (Free)', url: 'https://sre.google/books/', platform: 'book' },
              { title: 'SRE Best Practices Workbook', url: 'https://sre.google/books/', platform: 'book' },
              { title: 'DevOps & Kubernetes Conferences', url: 'https://www.youtube.com/results?search_query=kubecon', platform: 'youtube' },
              { title: 'Customer Reliability Engineering', url: 'https://www.google.com/url?q=https://sre.google/', platform: 'documentation' }
            ],
            [
              { title: 'Multi-Cloud Architecture Design', url: 'https://www.youtube.com/watch?v=ZW1xdTi6ufU', platform: 'youtube', type: 'youtube' },
              { title: 'AWS Architecture Whitepapers', url: 'https://aws.amazon.com/whitepapers/', platform: 'documentation' },
              { title: 'Azure Architecture Center', url: 'https://docs.microsoft.com/en-us/azure/architecture/', platform: 'documentation' },
              { title: 'GCP Solution Architectures', url: 'https://cloud.google.com/solutions', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Platform Engineering Principles', url: 'https://platformengineering.org/', platform: 'documentation' },
              { title: 'Internal Developer Portal Design', url: 'https://www.youtube.com/watch?v=OJjPVJInoXs', platform: 'youtube', type: 'youtube' },
              { title: 'Platform Engineering Academy', url: 'https://www.youtube.com/results?search_query=platform+engineering', platform: 'youtube' },
              { title: 'Gartner Infrastructure Research', url: 'https://www.gartner.com/en/information-technology', platform: 'research' }
            ],
            [
              { title: 'Edge Computing Architectures', url: 'https://www.youtube.com/watch?v=m3pPvt6k-Pg', platform: 'youtube', type: 'youtube' },
              { title: 'Service Mesh - Istio Guide', url: 'https://istio.io/latest/docs/', platform: 'documentation' },
              { title: 'Advanced Network Design', url: 'https://www.youtube.com/watch?v=pDjiFrAVPL0', platform: 'youtube', type: 'youtube' },
              { title: 'Security & Compliance Automation', url: 'https://www.cloudflare.com/learning/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Industry Conferences (KubeCon)', url: 'https://www.cncf.io/events/kubecon/', platform: 'conference' },
              { title: 'Open Source Leadership', url: 'https://github.com/topics/devops', platform: 'github' },
              { title: 'Tech Speaking & Conference Talks', url: 'https://www.youtube.com/results?search_query=devops+conference', platform: 'youtube' },
              { title: 'Advisory Board Positions', url: 'https://www.cncf.io/', platform: 'organization' }
            ]
          ]
        }
      },
      'UX/UI Designer': {
        beginner: {
          short_term: [
            [
              { title: 'The Design of Everyday Things (Book)', url: 'https://www.nngroup.com/books/design-everyday-things-revised/', platform: 'book' },
              { title: 'DesignCourse YouTube Channel', url: 'https://www.youtube.com/c/DesignCourse', platform: 'youtube' },
              { title: 'Dribbble Design Inspiration', url: 'https://www.dribbble.com/explore', platform: 'dribbble' },
              { title: 'Color Theory Complete Guide', url: 'https://www.youtube.com/watch?v=sM06lAyqMPA', platform: 'youtube', type: 'youtube' }
            ],
            [
              { title: 'Figma Official Getting Started', url: 'https://www.figma.com/resources/assets/getting-started-with-figma/', platform: 'figma' },
              { title: 'Figma YouTube Tutorials', url: 'https://www.youtube.com/c/Figma', platform: 'youtube' },
              { title: 'Interaction Design Foundation Courses', url: 'https://www.interaction-design.org/', platform: 'course' },
              { title: 'Don Norman Design Principles', url: 'https://www.nngroup.com/people/don-norman/', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Nielsen Norman Group Articles', url: 'https://www.nngroup.com/articles/', platform: 'documentation' },
              { title: 'A List Apart Design Blog', url: 'https://alistapart.com/', platform: 'blog' },
              { title: 'UX Design Institute Courses', url: 'https://www.uxdesigninstitute.com/', platform: 'course' },
              { title: 'UX Design Process Tutorial', url: 'https://www.youtube.com/watch?v=0o2RZ3aZ0zE', platform: 'youtube', type: 'youtube' }
            ]
          ],
          long_term: [
            [
              { title: 'Build Design Portfolio (Dribbble)', url: 'https://www.dribbble.com/', platform: 'dribbble' },
              { title: 'Write Case Studies', url: 'https://www.behance.net/', platform: 'behance' },
              { title: 'Designer Hangout Community', url: 'https://www.designerhangout.co/', platform: 'community' },
              { title: 'UX Design Competitions', url: 'https://www.dribbble.com/shots/recent', platform: 'dribbble' }
            ]
          ]
        },
        intermediate: {
          short_term: [
            [
              { title: 'Advanced Figma Design', url: 'https://egghead.io/topics/figma', platform: 'egghead' },
              { title: 'Design System Fundamentals', url: 'https://www.youtube.com/watch?v=u0H-jHD_zLw', platform: 'youtube', type: 'youtube' },
              { title: 'IBM Carbon Design System', url: 'https://www.carbondesignsystem.com/', platform: 'documentation' },
              { title: 'Google Material Design Guidelines', url: 'https://material.io/design', platform: 'documentation' }
            ],
            [
              { title: 'User Research Methods Guide', url: 'https://www.youtube.com/watch?v=Qa4J2rT9SaQ', platform: 'youtube', type: 'youtube' },
              { title: 'Nielsen Norman Research Courses', url: 'https://www.nngroup.com/courses/', platform: 'course' },
              { title: 'Rapid Prototyping Techniques', url: 'https://www.interaction-design.org/literature/article/prototyping', platform: 'documentation' },
              { title: 'Usability Testing Methods', url: 'https://www.youtube.com/watch?v=RyB2Qk15wFc', platform: 'youtube', type: 'youtube' }
            ]
          ],
          mid_term: [
            [
              { title: 'WCAG Accessibility Guidelines', url: 'https://www.w3.org/WAI/WCAG21/quickref/', platform: 'documentation' },
              { title: 'Google A11ycasts Series', url: 'https://www.youtube.com/playlist?list=PLNYkxOF6rcICWx0C9Xc-RgEzwLvePng7V', platform: 'youtube' },
              { title: 'WebAIM Accessibility Resources', url: 'https://webaim.org/', platform: 'documentation' },
              { title: 'Inclusive Design Thinking', url: 'https://www.microsoft.com/design/inclusive/', platform: 'documentation' }
            ],
            [
              { title: 'Interaction Design Patterns', url: 'https://www.interaction-design.org/', platform: 'documentation' },
              { title: 'Microinteractions by Dan Saffer', url: 'https://www.oreilly.com/library/view/microinteractions/9781491945957/', platform: 'book' },
              { title: 'Animation Design Principles', url: 'https://www.youtube.com/watch?v=A2WmrgQldeE', platform: 'youtube', type: 'youtube' },
              { title: 'Design System Maintenance Best Practices', url: 'https://www.designsystems.com/articles/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Design Thinking Workshops', url: 'https://www.interaction-design.org/shortcourses/design-thinking-workshop', platform: 'course' },
              { title: 'Human-Centered Design Certification', url: 'https://www.nngroup.com/courses/human-centered-design/', platform: 'course' },
              { title: 'UXPA & IxDA Conferences', url: 'https://www.uxpa.org/events', platform: 'conference' },
              { title: 'Design Leadership Development', url: 'https://www.nngroup.com/courses/', platform: 'course' }
            ]
          ]
        },
        expert: {
          short_term: [
            [
              { title: 'Don Norman Advanced Principles', url: 'https://www.nngroup.com/people/don-norman/', platform: 'documentation' },
              { title: 'John Maeda - Designing for AI', url: 'https://www.oreilly.com/library/view/the-laws-of-simplicity/9780262525671/', platform: 'book' },
              { title: 'Design Ethics Handbook', url: 'https://www.ethicsfordesigners.com/', platform: 'book' },
              { title: 'AJ&Smart Design Talks', url: 'https://www.youtube.com/c/AJSmart', platform: 'youtube' }
            ],
            [
              { title: 'Advanced Design Systems Architecture', url: 'https://www.youtube.com/watch?v=Y3h9ZB7LcwU', platform: 'youtube', type: 'youtube' },
              { title: 'Figma Plugin Development', url: 'https://www.figma.com/developers/docs', platform: 'documentation' },
              { title: 'Component Variant Systems', url: 'https://www.youtube.com/watch?v=C9L0q-D8RUY', platform: 'youtube', type: 'youtube' },
              { title: 'Design Tokens Strategy', url: 'https://www.designtokens.org/', platform: 'documentation' }
            ]
          ],
          mid_term: [
            [
              { title: 'Design Thinking at Scale', url: 'https://www.youtube.com/watch?v=-h_lddUBKQk', platform: 'youtube', type: 'youtube' },
              { title: 'Enterprise Design Patterns', url: 'https://www.youtube.com/results?search_query=enterprise+design+patterns', platform: 'youtube' },
              { title: 'Design Maturity Models', url: 'https://www.nngroup.com/articles/', platform: 'documentation' },
              { title: 'Business Strategy & Design', url: 'https://www.nngroup.com/courses/business-strategy-design/', platform: 'course' }
            ],
            [
              { title: 'Emerging Tech (AR/VR/Voice UX)', url: 'https://www.youtube.com/watch?v=xXGSM0aW3X0', platform: 'youtube', type: 'youtube' },
              { title: 'Magic Leap Design Guide', url: 'https://www.youtube.com/watch?v=pV8H9TnShCE', platform: 'youtube' },
              { title: 'Future Design Thinking', url: 'https://www.nngroup.com/articles/future-ux/', platform: 'documentation' },
              { title: 'Speculative Design Practice', url: 'https://www.interaction-design.org/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Design Conference Speaking (UXPA)', url: 'https://www.uxpa.org/events', platform: 'conference' },
              { title: 'Publish Design Research', url: 'https://www.nngroup.com/articles/submit-article/', platform: 'documentation' },
              { title: 'Design Leadership Articles & Publications', url: 'https://alistapart.com/', platform: 'blog' },
              { title: 'Mentor Next Generation Designers', url: 'https://www.nngroup.com/courses/', platform: 'course' }
            ]
          ]
        }
      },
      'Backend Developer': {
        beginner: {
          short_term: [
            [
              { title: 'Node.js Official Documentation', url: 'https://nodejs.org/en/docs/', platform: 'documentation' },
              { title: 'Node.js Fundamentals Complete', url: 'https://www.youtube.com/watch?v=Oe421EPjeBE', platform: 'youtube', type: 'youtube' },
              { title: 'Express.js Framework Guide', url: 'https://expressjs.com/', platform: 'documentation' },
              { title: 'Traversy Media Backend Tutorial', url: 'https://www.youtube.com/c/TraversyMedia', platform: 'youtube' }
            ],
            [
              { title: 'MongoDB University Courses', url: 'https://university.mongodb.com/', platform: 'mongodb' },
              { title: 'MySQL Official Documentation', url: 'https://dev.mysql.com/doc/', platform: 'documentation' },
              { title: 'PostgreSQL Advanced Reference', url: 'https://www.postgresql.org/docs/', platform: 'documentation' },
              { title: 'SQLTutorial.org Interactive Lessons', url: 'https://www.sqltutorial.org/', platform: 'tutorial' }
            ]
          ],
          mid_term: [
            [
              { title: 'RESTful API Design Best Practices', url: 'https://www.youtube.com/watch?v=SLwpqD8n3d0', platform: 'youtube', type: 'youtube' },
              { title: 'Postman API Documentation Tool', url: 'https://www.postman.com/', platform: 'documentation' },
              { title: 'JSON API Specification', url: 'https://jsonapi.org/', platform: 'documentation' },
              { title: 'API Design Principles Guide', url: 'https://www.youtube.com/watch?v=GfxxJrx92bA', platform: 'youtube' }
            ]
          ],
          long_term: [
            [
              { title: 'Build Real Backend Projects', url: 'https://github.com/', platform: 'github' },
              { title: 'GitHub Repository Best Practices', url: 'https://git-scm.com/book/en/v2', platform: 'book' },
              { title: 'Swagger/OpenAPI Documentation', url: 'https://swagger.io/', platform: 'documentation' },
              { title: 'Deploy Applications (Heroku, Railway)', url: 'https://www.heroku.com/', platform: 'deployment' }
            ]
          ]
        },
        intermediate: {
          short_term: [
            [
              { title: 'Advanced Node.js Patterns & Design', url: 'https://www.youtube.com/watch?v=8hzhz_vHnGY', platform: 'youtube', type: 'youtube' },
              { title: 'Udemy Advanced Node.js Course', url: 'https://www.udemy.com/course/nodejs-the-complete-guide/', platform: 'udemy' },
              { title: 'Event-Driven Architecture Patterns', url: 'https://www.youtube.com/watch?v=XohG9yQe4Ps', platform: 'youtube', type: 'youtube' },
              { title: 'ByteByteGo Backend Architecture', url: 'https://www.youtube.com/c/ByteByteGo', platform: 'youtube' }
            ],
            [
              { title: 'Database Design Fundamentals', url: 'https://www.youtube.com/watch?v=ztHopE5Wnpc', platform: 'youtube', type: 'youtube' },
              { title: 'SQL Query Optimization Techniques', url: 'https://www.youtube.com/watch?v=BHwzDmr6d7s', platform: 'youtube', type: 'youtube' },
              { title: 'PostgreSQL Advanced Features', url: 'https://www.postgresql.org/docs/current/features.html', platform: 'documentation' },
              { title: 'NoSQL Database Patterns', url: 'https://www.youtube.com/watch?v=v42ilhxV7Os', platform: 'youtube', type: 'youtube' }
            ]
          ],
          mid_term: [
            [
              { title: 'GraphQL Fundamentals & Setup', url: 'https://graphql.org/learn/', platform: 'documentation' },
              { title: 'Apollo GraphQL Server Docs', url: 'https://www.apollographql.com/docs/apollo-server/', platform: 'documentation' },
              { title: 'GraphQL Best Practices Guide', url: 'https://www.youtube.com/watch?v=jAi-16J9s_A', platform: 'youtube', type: 'youtube' },
              { title: 'Wes Bos GraphQL Complete Course', url: 'https://www.youtube.com/watch?v=SEMTj8w04Z8', platform: 'youtube', type: 'youtube' }
            ],
            [
              { title: 'Authentication & Authorization Explained', url: 'https://www.youtube.com/watch?v=GhrvZ5nUWNg', platform: 'youtube', type: 'youtube' },
              { title: 'OAuth 2.0 & OIDC Standards', url: 'https://oauth.net/2/', platform: 'documentation' },
              { title: 'JWT Implementation Guide', url: 'https://jwt.io/introduction', platform: 'documentation' },
              { title: 'Security Headers & Best Practices', url: 'https://owasp.org/www-project-top-ten/', platform: 'documentation' }
            ]
          ],
          long_term: [
            [
              { title: 'Microservices Architecture Design', url: 'https://microservices.io/', platform: 'documentation' },
              { title: 'System Design Primer GitHub', url: 'https://github.com/donnemartin/system-design-primer', platform: 'github' },
              { title: 'Message Queues (RabbitMQ & Kafka)', url: 'https://www.rabbitmq.com/getstarted.html', platform: 'documentation' },
              { title: 'Docker & Kubernetes Orchestration', url: 'https://docs.docker.com/', platform: 'documentation' }
            ]
          ]
        },
        expert: {
          short_term: [
            [
              { title: 'System Design Interview Preparation', url: 'https://www.systemexpert.io/', platform: 'educative' },
              { title: 'Designing Data-Intensive Applications', url: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/', platform: 'book' },
              { title: 'Tech Interview System Design', url: 'https://www.youtube.com/watch?v=DSGufdRTYLs', platform: 'youtube', type: 'youtube' },
              { title: 'CareerCup System Design Questions', url: 'https://www.careercup.com/', platform: 'community' }
            ],
            [
              { title: 'Distributed Databases Explained', url: 'https://www.youtube.com/watch?v=xI3o3ubInEE', platform: 'youtube', type: 'youtube' },
              { title: 'Consensus Algorithms (Raft, PBFT)', url: 'https://www.youtube.com/watch?v=sGkqyW4P8V8', platform: 'youtube', type: 'youtube' },
              { title: 'CQRS Pattern Implementation', url: 'https://martinfowler.com/bliki/CQRS.html', platform: 'documentation' },
              { title: 'Event Sourcing Architecture', url: 'https://www.youtube.com/watch?v=8JKjvY4etKc', platform: 'youtube', type: 'youtube' }
            ]
          ],
          mid_term: [
            [
              { title: 'Advanced GraphQL Federation & Composition', url: 'https://www.youtube.com/watch?v=vCe3mhzg5fI', platform: 'youtube', type: 'youtube' },
              { title: 'Apollo Federation Architecture', url: 'https://www.apollographql.com/docs/apollo-server/federation/introduction/', platform: 'documentation' },
              { title: 'Database Performance Optimization', url: 'https://www.youtube.com/watch?v=BHwzDmr6d7s', platform: 'youtube', type: 'youtube' },
              { title: 'Advanced Caching Strategies', url: 'https://redis.io/topics/introduction', platform: 'documentation' }
            ],
            [
              { title: 'Cloud-Native Development Practices', url: 'https://www.cncf.io/cloud-native/', platform: 'documentation' },
              { title: 'Serverless Architecture Guide', url: 'https://www.youtube.com/watch?v=ufLmReqT74w', platform: 'youtube', type: 'youtube' },
              { title: 'AWS Lambda Best Practices', url: 'https://docs.aws.amazon.com/lambda/', platform: 'documentation' },
              { title: 'Function as a Service Patterns', url: 'https://www.youtube.com/watch?v=POXtXwqJlTA', platform: 'youtube', type: 'youtube' }
            ]
          ],
          long_term: [
            [
              { title: 'Backend Conference Speaking', url: 'https://www.youtube.com/results?search_query=node.js+conference', platform: 'youtube' },
              { title: 'Lead Open Source Backend Projects', url: 'https://github.com/topics/nodejs', platform: 'github' },
              { title: 'Technical Blog & Articles Writing', url: 'https://www.hashnode.com/', platform: 'community' },
              { title: 'Architect Large-Scale Systems', url: 'https://highscalability.com/', platform: 'documentation' }
            ]
          ]
        }
      }
    };

    return resourcesMap[career] || null;
  };

  const createFallbackRoadmap = (career, level) => {
    const normalizedCareer = career || 'New Career';
    const normalizedLevel = level || 'beginner';
    const baseMonths = normalizedLevel === 'expert' ? 18 : normalizedLevel === 'intermediate' ? 12 : 8;

    // Get resources for this career and level
    const careerResources = getCareerResources(normalizedCareer, normalizedLevel);
    const resources = careerResources ? careerResources[normalizedLevel] : null;

    return {
      career: `${normalizedCareer} - ${normalizedLevel.charAt(0).toUpperCase() + normalizedLevel.slice(1)} Path`,
      skill_level: normalizedLevel,
      estimated_total_months: baseMonths,
      overview: `A flexible roadmap to start growing in ${normalizedCareer} at ${normalizedLevel} level.`,
      short_term: [
        {
          title: 'Foundation',
          description: `Build a strong foundation in ${normalizedCareer} basics.`,
          duration_months: 2,
          difficulty: 'Beginner',
          resources: resources ? resources.short_term[0] : ['Official Documentation', 'YouTube Tutorials', 'Codecademy', 'Online Courses'],
          milestones: ['Set up environment', 'Learn core tools']
        },
        {
          title: 'Practice and apply',
          description: 'Work on small practical projects',
          duration_months: 2,
          difficulty: 'Intermediate',
          resources: resources ? resources.short_term[1] : ['Mini-projects', 'Code exercises', 'Pair programming', 'Community Practice'],
          milestones: ['Complete 3 projects', 'Share code on GitHub']
        }
      ],
      mid_term: [
        {
          title: 'Deepen knowledge',
          description: `Explore advanced topics for ${normalizedCareer}.`,
          duration_months: 3,
          difficulty: 'Intermediate',
          resources: resources ? resources.mid_term[0] : ['Expert courses', 'Books', 'Community discussions', 'Advanced Projects'],
          milestones: ['Create complex project', 'Improve problem solving']
        }
      ],
      long_term: [
        {
          title: 'Professional impact',
          description: 'Move towards real-world workflows and collaboration.',
          duration_months: baseMonths - 7,
          difficulty: 'Advanced',
          resources: resources ? (resources.long_term ? resources.long_term[0] : resources.mid_term[0]) : ['Open source', 'Certifications', 'Mentoring', 'Portfolio'],
          milestones: ['Prepare portfolio', 'Apply for jobs']
        }
      ]
    };
  };

  const roadmapDatabase = {
    'Software Engineer': {
      beginner: createFallbackRoadmap('Software Engineer', 'beginner'),
      intermediate: createFallbackRoadmap('Software Engineer', 'intermediate'),
      expert: createFallbackRoadmap('Software Engineer', 'expert')
    },
    'Data Scientist': {
      beginner: createFallbackRoadmap('Data Scientist', 'beginner'),
      intermediate: createFallbackRoadmap('Data Scientist', 'intermediate'),
      expert: createFallbackRoadmap('Data Scientist', 'expert')
    },
    'DevOps Engineer': {
      beginner: createFallbackRoadmap('DevOps Engineer', 'beginner'),
      intermediate: createFallbackRoadmap('DevOps Engineer', 'intermediate'),
      expert: createFallbackRoadmap('DevOps Engineer', 'expert')
    },
    'Product Manager': {
      beginner: createFallbackRoadmap('Product Manager', 'beginner'),
      intermediate: createFallbackRoadmap('Product Manager', 'intermediate'),
      expert: createFallbackRoadmap('Product Manager', 'expert')
    },
    'UX/UI Designer': {
      beginner: createFallbackRoadmap('UX/UI Designer', 'beginner'),
      intermediate: createFallbackRoadmap('UX/UI Designer', 'intermediate'),
      expert: createFallbackRoadmap('UX/UI Designer', 'expert')
    },
    'Frontend Developer': {
      beginner: createFallbackRoadmap('Frontend Developer', 'beginner'),
      intermediate: createFallbackRoadmap('Frontend Developer', 'intermediate'),
      expert: createFallbackRoadmap('Frontend Developer', 'expert')
    },
    'Backend Developer': {
      beginner: createFallbackRoadmap('Backend Developer', 'beginner'),
      intermediate: createFallbackRoadmap('Backend Developer', 'intermediate'),
      expert: createFallbackRoadmap('Backend Developer', 'expert')
    },
    'Full Stack Developer': {
      beginner: createFallbackRoadmap('Full Stack Developer', 'beginner'),
      intermediate: createFallbackRoadmap('Full Stack Developer', 'intermediate'),
      expert: createFallbackRoadmap('Full Stack Developer', 'expert')
    },
    'Machine Learning Engineer': {
      beginner: createFallbackRoadmap('Machine Learning Engineer', 'beginner'),
      intermediate: createFallbackRoadmap('Machine Learning Engineer', 'intermediate'),
      expert: createFallbackRoadmap('Machine Learning Engineer', 'expert')
    },
    'Cybersecurity Analyst': {
      beginner: createFallbackRoadmap('Cybersecurity Analyst', 'beginner'),
      intermediate: createFallbackRoadmap('Cybersecurity Analyst', 'intermediate'),
      expert: createFallbackRoadmap('Cybersecurity Analyst', 'expert')
    },
    'Cloud Architect': {
      beginner: createFallbackRoadmap('Cloud Architect', 'beginner'),
      intermediate: createFallbackRoadmap('Cloud Architect', 'intermediate'),
      expert: createFallbackRoadmap('Cloud Architect', 'expert')
    },
    'Mobile App Developer': {
      beginner: createFallbackRoadmap('Mobile App Developer', 'beginner'),
      intermediate: createFallbackRoadmap('Mobile App Developer', 'intermediate'),
      expert: createFallbackRoadmap('Mobile App Developer', 'expert')
    }
  };

  // Initialize career and skill level from URL or location state
  useEffect(() => {
    const careerFromUrl = searchParams.get('career') || location.state?.career;
    const levelFromState = (location.state?.skillLevel || '').toLowerCase();
    const skillFromQuery = searchParams.get('skill');

    // Check for assessment results
    const assessmentResults = getLatestAssessmentResult();
    if (assessmentResults) {
      setAssessmentResult(assessmentResults);
      createSuggestedRoadmap(assessmentResults);
    }

    if (careerFromUrl) {
      setSelectedCareer(careerFromUrl);
    }

    if (['beginner', 'intermediate', 'expert'].includes(levelFromState)) {
      setSelectedSkillLevel(levelFromState);
    }

    if (skillFromQuery) {
      setCurrentSkill(skillFromQuery);
      const storedStatus = localStorage.getItem(`roadmap_${skillFromQuery}_status`);
      if (storedStatus) {
        try {
          setCompletionStatus(JSON.parse(storedStatus));
        } catch (e) {
          console.warn('Failed to parse roadmap completion status:', e);
        }
      }
    }
  }, [location.state, searchParams]);

  const handleLoadRoadmap = () => {
    if (!selectedCareer) return;

    try {
      setLoading(true);
      setError(null);

      const careerRoadmaps = roadmapDatabase[selectedCareer];
      if (!careerRoadmaps || !careerRoadmaps[selectedSkillLevel]) {
        const fallbackRoadmap = createFallbackRoadmap(selectedCareer, selectedSkillLevel);
        setRoadmap(fallbackRoadmap);
        setLoading(false);
        return;
      }

      setRoadmap(careerRoadmaps[selectedSkillLevel]);
    } catch (err) {
      setError('Failed to load roadmap');
    } finally {
      setLoading(false);
    }
  };

  // Auto-load when both career and skill level are set
  useEffect(() => {
    if (selectedCareer) {
      handleLoadRoadmap();
    }
  }, [selectedCareer, selectedSkillLevel]);

  const handleDownloadRoadmap = () => {
    if (!roadmap) return;

    try {
      const content = `Learning Roadmap: ${roadmap.career}
========================================
Total Duration: ${roadmap.estimated_total_months} months

SHORT-TERM (0-6 months):
${roadmap.short_term.map(step => `- ${step.title}: ${step.description}\n  Duration: ${step.duration_months} months`).join('\n')}

MID-TERM (6-12 months):
${roadmap.mid_term.map(step => `- ${step.title}: ${step.description}\n  Duration: ${step.duration_months} months`).join('\n')}

LONG-TERM (12+ months):
${roadmap.long_term.map(step => `- ${step.title}: ${step.description}\n  Duration: ${step.duration_months} months`).join('\n')}`;

      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
      element.setAttribute('download', `${roadmap.career}-roadmap.txt`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      alert('✓ Roadmap downloaded successfully!');
    } catch (err) {
      alert('Failed to download roadmap');
    }
  };

  const handleShareWithMentor = () => {
    if (!roadmap) return;

    try {
      const shareText = `Check out my learning roadmap for ${roadmap.career}! ${roadmap.estimated_total_months} months to success.`;

      if (navigator.share) {
        navigator.share({
          title: `${roadmap.career} Learning Roadmap`,
          text: shareText,
        });
      } else {
        const textToCopy = `${roadmap.career} Learning Roadmap\n\n${shareText}\n\nTotal Duration: ${roadmap.estimated_total_months} months`;
        navigator.clipboard.writeText(textToCopy).then(() => {
          alert('✓ Roadmap link copied to clipboard! Share it with your mentor.');
        });
      }
    } catch (err) {
      alert('Failed to share roadmap');
    }
  };

  const toggleStepCompletion = (phase, stepIndex) => {
    if (!currentSkill) return;

    const stepKey = `${phase}_${stepIndex}`;
    const newStatus = { ...completionStatus };
    newStatus[stepKey] = newStatus[stepKey] === 'completed' ? 'not_started' : 'completed';

    setCompletionStatus(newStatus);
    localStorage.setItem(`roadmap_${currentSkill}_status`, JSON.stringify(newStatus));
  };

  const calculateProgress = () => {
    if (!roadmap) return 0;

    const allSteps = [
      ...roadmap.short_term,
      ...roadmap.mid_term,
      ...roadmap.long_term
    ];

    const completedSteps = allSteps.filter((_, index) => {
      const phase = index < roadmap.short_term.length ? 'short' :
                   index < roadmap.short_term.length + roadmap.mid_term.length ? 'mid' : 'long';
      const stepIndex = index < roadmap.short_term.length ? index :
                       index < roadmap.short_term.length + roadmap.mid_term.length ?
                       index - roadmap.short_term.length : index - roadmap.short_term.length - roadmap.mid_term.length;
      const stepKey = `${phase}_${stepIndex}`;
      return completionStatus[stepKey] === 'completed';
    }).length;

    return Math.round((completedSteps / allSteps.length) * 100);
  };

  const getNextSkillSuggestion = () => {
    const skillProgression = {
      javascript: 'react',
      python: 'datascience',
      react: 'javascript',
      datascience: 'python'
    };

    return skillProgression[currentSkill] || 'javascript';
  };

  const isRoadmapComplete = () => {
    return calculateProgress() === 100;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const RoadmapPhase = ({ phase, title, steps }) => (
    <div className={`roadmap-phase phase-${phase}`}>
      <h3>{title}</h3>
      <div className="phase-timeline">
        {steps.map((step, i) => {
          const stepKey = `${phase}_${i}`;
          const status = completionStatus[stepKey] || 'not_started';
          const statusIcon = status === 'completed' ? '✅' : status === 'in_progress' ? '⏳' : '📝';

          return (
            <div key={i} className="timeline-step">
              <div className="step-marker"></div>
              <div className="step-content">
                <div className="step-header">
                  <button
                    className="step-toggle"
                    onClick={() => toggleStepCompletion(phase, i)}
                    title={`Mark as ${status === 'completed' ? 'not started' : 'completed'}`}
                  >
                    {statusIcon}
                  </button>
                  <h4>{step.title}</h4>
                  <div className="step-meta">
                    <span className="duration">⏱️ {step.duration_months} months</span>
                    <span className="difficulty">{step.difficulty}</span>
                  </div>
                </div>
                <p className="step-description">{step.description}</p>

                {step.milestones && step.milestones.length > 0 && (
                  <div className="milestones">
                    <strong>Key Milestones:</strong>
                    <ul className="milestone-list">
                      {step.milestones.map((milestone, j) => (
                        <li key={j}>✓ {milestone}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="resources">
                  <strong>📚 Resources:</strong>
                  <ul>
                    {step.resources && step.resources.map((res, j) => (
                      <li key={j}>
                        <RenderResource resource={res} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="roadmap-container">
      <header className="roadmap-header">
        <div className="header-content">
          <h1>Learning Roadmap</h1>
          <p>Your structured path to career success</p>
        </div>
        {onClose && (
          <button className="btn btn-secondary close-btn" onClick={onClose}>
            ← Back to Dashboard
          </button>
        )}
      </header>

      {/* Assessment-Based Suggestion */}
      {assessmentResult && suggestedRoadmap && !useSuggestion && (
        <div className="assessment-suggestion-section">
          <div className="suggestion-banner">
            <div className="suggestion-content">
              <h3>📊 Roadmap Based on Your Assessment</h3>
              <p>
                Based on your <strong>{assessmentResult.score}%</strong> score in the {assessmentResult.test}, 
                we recommend starting at <strong>{suggestedRoadmap.level.charAt(0).toUpperCase() + suggestedRoadmap.level.slice(1)}</strong> level 
                for <strong>{suggestedRoadmap.career}</strong>
              </p>
              <div className="suggestion-buttons">
                <button className="btn btn-primary" onClick={handleAcceptSuggestion}>
                  ✓ Start Suggested Roadmap
                </button>
                <button className="btn btn-secondary" onClick={() => setAssessmentResult(null)}>
                  Choose Your Own Path
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {!selectedCareer ? (
        <div className="roadmap-selector-section">
          <div className="selector-container">
            <h2>Choose Your Career Path</h2>
            <div className="roadmap-selector">
              <div className="selector-group">
                <label>Select Career Path</label>
                <select
                  value={selectedCareer}
                  onChange={(e) => setSelectedCareer(e.target.value)}
                  className="career-selector"
                >
                  <option value="">Select a career...</option>
                  {careers.map((career) => (
                    <option key={career} value={career}>
                      {career}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      ) : !roadmap ? (
        <div className="roadmap-selector-section">
          <div className="selector-container">
            <h2>Select Your Skill Level</h2>
            <p className="selected-career">Career: <strong>{selectedCareer}</strong></p>
            <div className="roadmap-selector">
              <div className="selector-group">
                <label>Skill Level</label>
                <select
                  value={selectedSkillLevel}
                  onChange={(e) => setSelectedSkillLevel(e.target.value)}
                  className="skill-selector"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
            </div>
            <div className="selector-actions">
              <button 
                className="btn btn-primary" 
                onClick={handleLoadRoadmap}
                disabled={!selectedSkillLevel}
              >
                View Your Roadmap →
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => setSelectedCareer('')}
              >
                ← Back
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {error && <div className="error-message">{error}</div>}

      {roadmap && (
        <div className="roadmap-content">
          <div className="roadmap-overview">
            <div className="overview-header">
              <h2>{roadmap.career}</h2>
              <span className="skill-badge">{roadmap.skill_level?.toUpperCase()}</span>
            </div>
            <p className="overview-description">{roadmap.overview}</p>
            <p className="total-duration">
              ⏱️ Total Estimated Duration: <strong>{roadmap.estimated_total_months} months</strong>
            </p>

            {currentSkill && (
              <div className="progress-section">
                <h3>📊 Progress Tracking</h3>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${calculateProgress()}%` }}
                  ></div>
                </div>
                <p className="progress-text">
                  <strong>{calculateProgress()}% Complete</strong> - Keep up the great work!
                </p>

                {isRoadmapComplete() && (
                  <div className="completion-celebration">
                    <h4>🎉 Roadmap Completed!</h4>
                    <p>Next Skill to Learn: <strong>{getNextSkillSuggestion()}</strong></p>
                    <button
                      className="btn btn-primary"
                      onClick={() => navigate(`/roadmap?skill=${getNextSkillSuggestion()}`)}
                    >
                      Start Next Skill →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="roadmap-phases">
            <RoadmapPhase
              phase="short"
              title="🚀 Short-term (Phase 1)"
              steps={roadmap.short_term}
            />
            <RoadmapPhase
              phase="mid"
              title="📈 Mid-term (Phase 2)"
              steps={roadmap.mid_term}
            />
            <RoadmapPhase
              phase="long"
              title="🎯 Long-term (Phase 3)"
              steps={roadmap.long_term}
            />
          </div>

          <div className="roadmap-actions">
            <button className="btn btn-primary" onClick={handleDownloadRoadmap}>
              📥 Download Full Roadmap
            </button>
            <button className="btn btn-secondary" onClick={handleShareWithMentor}>
              📤 Share with Mentor
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Roadmap;
