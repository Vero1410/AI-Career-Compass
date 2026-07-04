# SkillAssessment & Roadmap Component Analysis

## 1. SKILLASSESSMENT COMPONENT

### File Location
- **Main Component**: [frontend/src/components/SkillAssessment/SkillAssessment.jsx](frontend/src/components/SkillAssessment/SkillAssessment.jsx)
- **Related Utilities**: 
  - [frontend/src/utils/assessmentAnalytics.js](frontend/src/utils/assessmentAnalytics.js)
  - [frontend/src/utils/profileManager.js](frontend/src/utils/profileManager.js)
- **API Service**: [frontend/src/services/api.js](frontend/src/services/api.js)
- **Styles**: [frontend/src/styles/SkillAssessment.css](frontend/src/styles/SkillAssessment.css)

### Component Structure & Main Logic

#### State Management
```javascript
const [assessments, setAssessments] = useState([]);
const [selectedAssessment, setSelectedAssessment] = useState(null);
const [questions, setQuestions] = useState([]);
const [currentQuestion, setCurrentQuestion] = useState(0);
const [answers, setAnswers] = useState({});
const [testStarted, setTestStarted] = useState(false);
const [testCompleted, setTestCompleted] = useState(false);
const [result, setResult] = useState(null);
const [previousAttempt, setPreviousAttempt] = useState(null);
const [activeResultTab, setActiveResultTab] = useState('summary');
const [personalizedLoading, setPersonalizedLoading] = useState(false);
const [personalizedOutput, setPersonalizedOutput] = useState(null);
```

#### Main Flow
1. **Load Assessments** (useEffect on mount)
   - Fetches from `/api/assessment/list` 
   - Falls back to hardcoded assessment list if API fails
   - Assessments include: JavaScript, React, Python, Data Science

2. **Start Assessment** (`startAssessment()`)
   - Selects assessment by ID
   - Loads 10 questions from QUESTION_BANK object
   - Checks for previous attempts from localStorage
   - Sets up test environment

3. **Test Navigation**
   - `handleNextQuestion()` - Move to next question
   - `handlePreviousQuestion()` - Move to previous question
   - `handleAnswerSelect()` - Store selected answer

4. **Submit Assessment** (`submitAssessment()`)
   - Calculates score: `(correctAnswers / totalQuestions) * 100`
   - Determines level using `getLevelFromPercentage()`
   - Saves result to localStorage
   - Triggers personalized output generation

### Data Stored & Returned After Test Completion

#### Result Object Structure
```javascript
{
  test: string,                    // e.g., "JavaScript Fundamentals"
  skillKey: string,               // e.g., 'javascript'
  score: number,                  // 0-100 percentage
  correctAnswers: number,         // e.g., 8 out of 10
  totalQuestions: number,         // 10
  passed: boolean,                // >= passingScore (usually 70%)
  passingScore: number,           // e.g., 70
  level: string,                  // 'Beginner', 'Intermediate', 'Expert'
  levelEmoji: string,             // '🟢', '🟡', '🔴'
  roadmap: object                 // Roadmap suggestions
}
```

#### Stored in Result (savedStoredResult)
**localStorage Key**: `assessment_results`
```javascript
{
  [skillKey]: {
    test: string,
    score: number,
    level: string,
    date: ISO timestamp
  }
}
```

### Results/Completion State Handling

#### Score Bands
- **Low (0-49%)**: "Foundations first" - Beginner level (🟢)
- **Medium (50-79%)**: "Build practical depth" - Intermediate level (🟡)
- **High (80-100%)**: "Advance toward specialization" - Expert level (🔴)

#### Completion Flow
1. **Calculate Results**
   - Count correct answers
   - Map to percentage and level
   - Compare against passing score

2. **Store Results**
   - `saveStoredResult()` stores to localStorage with key `assessment_results`
   - Previous attempts preserved for comparison

3. **Generate Personalized Output** (`generatePersonalizedOutput()`)
   - Loads user profile from API
   - Determines preferred career
   - Fetches required skills for career
   - Fetches skill gap data
   - Loads roadmap (or fallback)
   - Builds skill map

#### Result Display (Three Tabs)
1. **Summary Tab**
   - Score percentage & count
   - Current level
   - Previous attempt comparison
   - Roadmap guidance

2. **Personalized Roadmap Tab**
   - Career-specific roadmap (short/mid/long term)
   - Skill gaps to focus on
   - Resources and milestones
   - Link to full roadmap view

3. **Career Skill Map Tab**
   - Skills mapped by status (Strong/Developing/Missing)
   - Current vs. target level
   - Gap analysis

### Existing Mechanism to Save Assessment Results

#### localStorage
- **Key**: `assessment_results`
- **Format**: JSON object mapping skillKey to result
- **Retrieved by**: `getStoredResults()` function
- **Used by**: Dashboard, Roadmap components

#### API Integration
The component **prepares data for API** but doesn't currently POST to backend:
- Uses `careerAPI.getRoadmap()` - with skill gaps parameter
- Uses `careerAPI.getSkillGap()` - to get dynamic gaps
- Uses `careerAPI.getRequiredSkills()` - to load skills for career
- Uses `userAPI.getProfile()` - to get current profile

**No direct API call to save assessment results** - only localStorage persistence exists.

---

## 2. ROADMAP COMPONENT

### File Location
- **Main Component**: [frontend/src/components/Roadmap/Roadmap.jsx](frontend/src/components/Roadmap/Roadmap.jsx)
- **Styles**: [frontend/src/styles/Roadmap.css](frontend/src/styles/Roadmap.css)
- **Implementation Docs**: [frontend/SKILLGAP_IMPLEMENTATION.md](frontend/SKILLGAP_IMPLEMENTATION.md) (if exists)

### Component Props & State

#### Props
```javascript
Roadmap.propTypes = {
  onClose: PropTypes.func  // Optional callback when modal closes
}
```

#### Internal State
```javascript
const [selectedCareer, setSelectedCareer] = useState('');
const [selectedSkillLevel, setSelectedSkillLevel] = useState('beginner');
const [roadmap, setRoadmap] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [completionStatus, setCompletionStatus] = useState({});
const [currentSkill, setCurrentSkill] = useState(null);
```

### How It Handles Career & Skill Level Selection

#### Input Sources (in order of precedence)
1. **URL Query Parameters** (`searchParams.get('career')`, `searchParams.get('skill')`)
2. **Route Location State** (`location.state?.career`, `location.state?.skillLevel`)
3. **User Selection** (career dropdown → skill level dropdown)

#### Initialization Effect
```javascript
useEffect(() => {
  const careerFromUrl = searchParams.get('career') || location.state?.career;
  const levelFromState = (location.state?.skillLevel || '').toLowerCase();
  const skillFromQuery = searchParams.get('skill');
  
  if (careerFromUrl) setSelectedCareer(careerFromUrl);
  if (['beginner', 'intermediate', 'expert'].includes(levelFromState)) 
    setSelectedSkillLevel(levelFromState);
  if (skillFromQuery) setCurrentSkill(skillFromQuery);
}, [location.state, searchParams]);
```

#### Career Selection
- **Hardcoded List** of 12 careers:
  - Software Engineer, Data Scientist, DevOps Engineer, Product Manager
  - UX/UI Designer, Frontend Developer, Backend Developer, Full Stack Developer
  - Machine Learning Engineer, Cybersecurity Analyst, Cloud Architect, Mobile App Developer

- **Selection Method**: Dropdown select → triggers `handleLoadRoadmap()`

#### Skill Level Selection
- **Three Tiers**: beginner, intermediate, expert
- **Stored in**: `selectedSkillLevel` state
- **Auto-loads** when both career and level are set

### Roadmap Loading & Display

#### Auto-Load Trigger
```javascript
useEffect(() => {
  if (selectedCareer) {
    handleLoadRoadmap();
  }
}, [selectedCareer, selectedSkillLevel]);
```

#### Roadmap Data Sources
1. **Primary**: `roadmapDatabase` object (hardcoded fallback)
   - 12 careers × 3 levels = 36 pre-generated roadmap variants
   - Contains: short_term, mid_term, long_term phases

2. **Secondary**: `createFallbackRoadmap()` function
   - Generates dynamic roadmap if not in database
   - Uses career name + skill level

3. **Available Career Resources**
   - Extensive learning resources for each career/level combination
   - Retrieved from `getCareerResources(career, level, phase)`

#### Roadmap Content Structure
```javascript
{
  career: string,                    // e.g., "Python Basics - Intermediate"
  skill_level: string,              // 'beginner', 'intermediate', 'expert'
  estimated_total_months: number,   // e.g., 12
  overview: string,
  short_term: [                     // 0-6 months
    {
      title: string,
      description: string,
      duration_months: number,
      difficulty: string,
      resources: string[],
      milestones: string[]
    }
  ],
  mid_term: [...],                  // 6-12 months
  long_term: [...]                  // 12+ months
}
```

### Props Analysis
The component accepts:
- `onClose` prop (optional function) - displayed as back button in header if provided
- No other direct props - all state managed internally
- **Navigation via URL**: Uses `useSearchParams` and `useLocation` hooks

### Integration Points Between Components

#### 1. **Direct Navigation Link**
From SkillAssessment result → Roadmap:
```javascript
navigate(`/roadmap/${skill}?skill=${skill}`, {
  state: {
    skill,
    career,
    skillLevel
  }
});
```

#### 2. **Skill-to-Career Mapping**
```javascript
const ROADMAP_SKILL_CONFIG = {
  javascript: { career: 'Software Engineer', defaultLevel: 'beginner' },
  python: { career: 'Data Scientist', defaultLevel: 'beginner' },
  react: { career: 'Frontend Developer', defaultLevel: 'intermediate' },
  datascience: { career: 'Data Scientist', defaultLevel: 'intermediate' }
};
```

#### 3. **Score-Based Skill Gaps**
From assessment score, derives focus skills:
```javascript
const SKILL_FOCUS_BY_ASSESSMENT = {
  javascript: ['JavaScript', 'Problem Solving', 'APIs', 'Async Programming'],
  python: ['Python', 'Data Structures', 'Debugging', 'Automation'],
  react: ['React', 'Component Architecture', 'State Management', 'Testing'],
  datascience: ['Python', 'Statistics', 'Machine Learning', 'Visualization']
};
```

#### 4. **Skill Gap Integration**
```javascript
const deriveRoadmapSkillGaps = (result, skillGapData) => {
  const focusSkills = SKILL_FOCUS_BY_ASSESSMENT[result.skillKey] || [];
  const skillGapItems = skillGapData?.gap_skills || skillGapData?.missing_skills || [];
  
  // Score determines how many gaps to include
  if (result.score <= 49) return 7-8 gaps
  if (result.score <= 79) return 6 gaps
  return 3 gaps + portfolio focus
};
```

#### 5. **Personalized Skill Map Building**
```javascript
const buildPersonalizedSkillMap = ({
  requiredSkills,
  userSkills,
  focusSkills,
  score
}) => {
  // Maps current skills → target skills for career
  // Shows gap analysis (Missing/Developing/Strong)
};
```

### Data Flow Diagram
```
SkillAssessment
    ↓
    (submitAssessment)
    ↓
    Result Object {score, skillKey, level}
    ↓
    (generatePersonalizedOutput)
    ┣━ Fetch user profile
    ┣━ Fetch required skills
    ┣━ Fetch skill gaps
    ┗━ Fetch roadmap → [Roadmap Component]
    ↓
navigate('/roadmap/javascript?skill=javascript', {
  state: { skill, career, skillLevel }
})
    ↓
Roadmap.jsx
    ┣━ Parse URL params & location.state
    ┣━ Set selectedCareer, selectedSkillLevel
    ┣━ handleLoadRoadmap()
    ┣━ Display 3-phase roadmap
    ┣━ Track progress (localStorage: roadmap_${skill}_status)
    ┗━ Show personalized resources
```

---

## 3. KEY FUNCTIONS & UTILITIES

### SkillAssessment Functions
| Function | Purpose | Returns |
|----------|---------|---------|
| `fetchAssessments()` | Load available assessments | Sets state |
| `startAssessment(id)` | Initialize test | Sets questions, state |
| `handleAnswerSelect(qId, answer)` | Store answer | Updates state |
| `handleNextQuestion()` | Navigate forward | Updates currentQuestion |
| `handlePreviousQuestion()` | Navigate backward | Updates currentQuestion |
| `submitAssessment()` | Calculate & store result | Creates result object |
| `generatePersonalizedOutput()` | Fetch & build personalized data | Sets personalizedOutput |
| `getStoredResults()` | Retrieve localStorage data | Object or {} |
| `saveStoredResult(key, result)` | Persist to localStorage | - |
| `getLevelFromPercentage(%)` | Map score to level | {label, emoji} |
| `getScoreBand(score)` | Categorize score | 'low'/'medium'/'high' |
| `deriveRoadmapSkillGaps()` | Extract focus skills | String[] |

### Roadmap Functions
| Function | Purpose | Returns |
|----------|---------|---------|
| `handleLoadRoadmap()` | Load/generate roadmap | Sets roadmap state |
| `handleDownloadRoadmap()` | Export as text file | - |
| `handleShareWithMentor()` | Share via clipboard | - |
| `toggleStepCompletion()` | Mark step done/undone | Updates localStorage |
| `calculateProgress()` | Compute % complete | Number 0-100 |
| `getNextSkillSuggestion()` | Suggest next skill | String |
| `isRoadmapComplete()` | Check if 100% done | Boolean |
| `createFallbackRoadmap()` | Generate fallback data | Roadmap object |
| `getCareerResources()` | Lookup learning resources | String[][] or null |

### Utility Modules
| Module | Key Exports | Purpose |
|--------|-------------|---------|
| `assessmentAnalytics.js` | `getAssessmentResults()`, `determineLevelFromScores()`, `generateSkillsFromAssessments()`, `generateDynamicRecommendations()` | Dashboard analytics |
| `profileManager.js` | `saveProfile()`, `loadProfile()`, `updateProfile()`, `clearProfile()` | localStorage profile management |
| `api.js` | `authAPI`, `userAPI`, `careerAPI`, `adminAPI` | API communication layer |

---

## 4. EXISTING DATA STRUCTURES

### Assessment Questions Bank
```javascript
const QUESTION_BANK = {
  [skillKey]: [
    {
      id: string,
      question_text: string,
      option_a/b/c/d: string,
      correct_answer: 'A'|'B'|'C'|'D'
    }
  ]
}
```
- **Coverage**: javascript (10), python (10), react (10), datascience (10)
- **Stored in**: SkillAssessment.jsx directly

### Hardcoded Roadmap Database
```javascript
const roadmapDatabase = {
  'Software Engineer': {
    beginner: Roadmap,
    intermediate: Roadmap,
    expert: Roadmap
  },
  // ... 11 more careers
}
```

### Career-to-Skill Mapping
```javascript
const SKILL_TO_CAREER = {
  javascript: 'Full Stack Developer',
  react: 'Frontend Developer',
  python: 'Data Scientist',
  datascience: 'Data Scientist',
  typescript: 'Full Stack Developer',
  nodejs: 'Backend Developer',
  sql: 'Database Engineer'
};
```

---

## 5. INTEGRATION PATTERNS

### Pattern 1: Assessment → Roadmap Navigation
```javascript
// From SkillAssessment.jsx
onClick={() => {
  navigate(`/roadmap?skill=${skill}`, {
    state: { skill, career, skillLevel }
  });
}}
```

### Pattern 2: Score-to-Career Mapping
Assessment score + skillKey → preferred career for Roadmap

### Pattern 3: Skill Gap Analysis Integration
Assessment results feed skill gaps → Roadmap shows focused learning path

### Pattern 4: Progress Persistence
- Assessment results: `localStorage['assessment_results']`
- Roadmap progress: `localStorage['roadmap_${skill}_status']`
- User profile: `localStorage['userProfile']`

### Pattern 5: API Fallbacks
If API calls fail:
- Assessment uses hardcoded question bank
- Roadmap uses fallback generator function
- Both gracefully degrade to client-side data

---

## 6. MISSING/INCOMPLETE INTEGRATIONS

### Gaps Identified
1. **No API Persistence**: Assessment results only saved to localStorage, not backend
2. **No Real-time Sync**: If user has multiple devices, data won't sync
3. **No Assessment-Roadmap Feedback Loop**: Results don't auto-update roadmap preferences
4. **Limited Assessment Data**: Only 40 total questions (10 per skill)
5. **No Assessment Retry Logic**: Tests can be retaken, but no tracking of improvement
6. **No Skill Assessment Prerequisites**: Can't enforce learning order

### Recommended Enhancements
- Add `POST /career/assessment` endpoint to save results
- Add assessment history tracking
- Auto-sync roadmap when new assessment completed
- Add adaptive assessment difficulty
- Implement skill validation after roadmap completion

---

## SUMMARY TABLE

| Aspect | SkillAssessment | Roadmap |
|--------|-----------------|---------|
| **File** | SkillAssessment.jsx | Roadmap.jsx |
| **Props** | None | onClose (optional) |
| **Input Method** | Dropdown selection | URL params + dropdown |
| **Data Source** | QUESTION_BANK (embedded) | roadmapDatabase (embedded) |
| **Storage** | localStorage['assessment_results'] | localStorage['roadmap_${skill}_status'] |
| **API Integration** | Partial (fetch only) | Partial (fetch only) |
| **Output** | Result {score, level, roadmap} | 3-phase learning plan |
| **Integration Point** | Via navigate() with state | Via location.state & searchParams |

