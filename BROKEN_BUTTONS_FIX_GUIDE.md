# Broken Buttons - Fix Guide

**Date:** March 22, 2026  
**Total Broken Buttons:** 5

---

## Issue #9: CareerRecommendations - "View Learning Roadmap" Button

### Location
**File:** `frontend/src/components/CareerRecommendations/CareerRecommendations.jsx`  
**Component:** CareerRecommendations  
**Line:** ~75-80 (details panel)

### Current Code
```jsx
<button className="btn btn-primary">View Learning Roadmap</button>
```

### Problem
- ❌ No `onClick` handler
- ❌ Button does nothing when clicked
- ❌ User expects to navigate to roadmap view

### Root Cause
The button element exists but has no `onClick` event handler attached.

### Fix
**Option 1:** Add inline handler with state management
```jsx
const [showRoadmap, setShowRoadmap] = useState(false);

{selectedCareer ? (
  <div className="career-details">
    {/* ... existing code ... */}
    <button 
      className="btn btn-primary"
      onClick={() => setShowRoadmap(true)}
    >
      View Learning Roadmap
    </button>
  </div>
) : null}

{showRoadmap && (
  <Roadmap 
    initialCareer={selectedCareer.career}
    onClose={() => setShowRoadmap(false)}
  />
)}
```

**Option 2:** Use existing navigation pattern from Dashboard
```jsx
import { Roadmap } from '../Roadmap/Roadmap';

// Add state
const [showRoadmap, setShowRoadmap] = useState(false);
const [selectedCareerForRoadmap, setSelectedCareerForRoadmap] = useState('');

// Add handler function
const handleViewLearningRoadmap = (careerName) => {
  setSelectedCareerForRoadmap(careerName);
  setShowRoadmap(true);
};

// Update button
<button 
  className="btn btn-primary"
  onClick={() => handleViewLearningRoadmap(selectedCareer.career)}
>
  View Learning Roadmap
</button>

// Add conditional render for Roadmap modal
{showRoadmap && (
  <Roadmap
    initialCareer={selectedCareerForRoadmap}
    onClose={() => {
      setShowRoadmap(false);
      setSelectedCareerForRoadmap('');
    }}
  />
)}
```

### Estimated Effort
- ⏱️ 5-10 minutes
- 📝 Import statement (1 line)
- 📝 State management (2 lines)
- 📝 Handler function (4 lines)
- 📝 Button onClick (1 line)
- 📝 Conditional render (6 lines)

### Testing Steps
1. Navigate to CareerRecommendations page
2. Click on any career card
3. Verify "View Learning Roadmap" button appears
4. Click button
5. Verify Roadmap component loads with selected career
6. Click "Back to Dashboard" in Roadmap
7. Verify return to CareerRecommendations

---

## Issue #12: Roadmap - "Download Roadmap" Button

### Location
**File:** `frontend/src/components/Roadmap/Roadmap.jsx`  
**Component:** Roadmap  
**Line:** ~115 (roadmap-actions section)

### Current Code
```jsx
<button className="btn btn-primary">Download Roadmap</button>
```

### Problem
- ❌ No `onClick` handler
- ❌ Button does nothing when clicked
- ❌ User cannot export/save roadmap

### Root Cause
The button was added to the UI but the download functionality was never implemented.

### Fix
**Option 1:** HTML5 Print/Save (Simplest)
```jsx
const handleDownloadRoadmap = () => {
  window.print();
};

<button 
  className="btn btn-primary"
  onClick={handleDownloadRoadmap}
>
  Download Roadmap
</button>
```
- Pros: Works immediately, uses browser's native print-to-PDF
- Cons: Opens print dialog instead of direct download

**Option 2:** Generate PDF (More professional)
```jsx
import html2pdf from 'html2pdf.js';

const handleDownloadRoadmap = () => {
  const element = document.getElementById('roadmap-content');
  const opt = {
    margin: 10,
    filename: `${roadmap.career}-roadmap.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
  };
  html2pdf().set(opt).from(element).save();
};

// Add ID to roadmap content div
<div className="roadmap-content" id="roadmap-content">
  {/* existing roadmap content */}
</div>

<button 
  className="btn btn-primary"
  onClick={handleDownloadRoadmap}
>
  📥 Download Roadmap
</button>
```
- Pros: Clean PDF output, customizable formatting
- Cons: Requires html2pdf library installation

**Option 3:** JSON Export (For data portability)
```jsx
const handleDownloadRoadmap = () => {
  const dataStr = JSON.stringify(roadmap, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${roadmap.career}-roadmap.json`;
  link.click();
};

<button 
  className="btn btn-primary"
  onClick={handleDownloadRoadmap}
>
  📥 Download as JSON
</button>
```
- Pros: Preserves all data, lightweight
- Cons: Not human-readable for non-technical users

### Recommendation
**Use Option 1 (Print) + Option 2 (PDF):**
```jsx
const handleDownloadRoadmap = () => {
  // Try to use html2pdf if available, fallback to print
  if (typeof html2pdf !== 'undefined') {
    const element = document.getElementById('roadmap-content');
    html2pdf().set({
      margin: 10,
      filename: `${roadmap.career}-roadmap.pdf`,
      image: { type: 'jpeg', quality: 0.98 }
    }).from(element).save();
  } else {
    window.print();
  }
};
```

### Estimated Effort
- ⏱️ 10-30 minutes (depends on Option chosen)
- **Option 1:** 5 minutes
- **Option 2:** 20 minutes + npm install
- **Option 3:** 10 minutes

### Dependencies
- Option 1: None
- Option 2: `npm install html2pdf.js`
- Option 3: None

---

## Issue #13: Roadmap - "Share with Mentor" Button

### Location
**File:** `frontend/src/components/Roadmap/Roadmap.jsx`  
**Component:** Roadmap  
**Line:** ~116 (roadmap-actions section)

### Current Code
```jsx
<button className="btn btn-secondary">Share with Mentor</button>
```

### Problem
- ❌ No `onClick` handler
- ❌ Button does nothing when clicked
- ❌ User cannot share roadmap

### Root Cause
The button was added to the UI but the sharing functionality was never implemented.

### Fix
**Option 1:** Use Web Share API (Modern browsers)
```jsx
const handleShareWithMentor = async () => {
  const shareData = {
    title: `${roadmap.career} Learning Roadmap`,
    text: `Check out this learning roadmap for ${roadmap.career}. Total duration: ${roadmap.estimated_total_months} months.`,
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      // Fallback: Copy to clipboard
      const textToCopy = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
      await navigator.clipboard.writeText(textToCopy);
      alert('Roadmap link copied to clipboard!');
    }
  } catch (err) {
    console.error('Error sharing:', err);
    alert('Could not share. Please try again.');
  }
};

<button 
  className="btn btn-secondary"
  onClick={handleShareWithMentor}
>
  👥 Share with Mentor
</button>
```

**Option 2:** Email share (More reliable)
```jsx
const handleShareWithMentor = () => {
  const subject = encodeURIComponent(`${roadmap.career} Learning Roadmap`);
  const body = encodeURIComponent(
    `Check out this learning roadmap for ${roadmap.career}.\n\n` +
    `Total Duration: ${roadmap.estimated_total_months} months\n\n` +
    `${window.location.href}`
  );
  
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
};

<button 
  className="btn btn-secondary"
  onClick={handleShareWithMentor}
>
  📧 Share via Email
</button>
```

**Option 3:** Modal with sharing options (Most flexible)
```jsx
const [showShareModal, setShowShareModal] = useState(false);

const handleShareWithMentor = () => {
  setShowShareModal(true);
};

const handleCopyLink = () => {
  navigator.clipboard.writeText(window.location.href);
  alert('Link copied to clipboard!');
};

const handleEmailShare = () => {
  const subject = encodeURIComponent(`${roadmap.career} Learning Roadmap`);
  const body = encodeURIComponent(
    `Check out this learning roadmap for ${roadmap.career}.\n${window.location.href}`
  );
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
};

<button 
  className="btn btn-secondary"
  onClick={handleShareWithMentor}
>
  👥 Share with Mentor
</button>

{showShareModal && (
  <div className="share-modal">
    <div className="share-options">
      <button onClick={handleCopyLink}>📋 Copy Link</button>
      <button onClick={handleEmailShare}>📧 Email</button>
      {navigator.share && (
        <button onClick={async () => {
          await navigator.share({
            title: `${roadmap.career} Roadmap`,
            text: `Learning roadmap for ${roadmap.career}`,
            url: window.location.href
          });
          setShowShareModal(false);
        }}>
          🔗 Share More
        </button>
      )}
      <button onClick={() => setShowShareModal(false)}>Close</button>
    </div>
  </div>
)}
```

### Recommendation
**Start with Option 1 (Web Share API with Fallback):**
- Modern, clean user experience
- Works with native share on mobile
- Graceful fallback to clipboard
- No additional dependencies

### Estimated Effort
- ⏱️ 10-15 minutes
- **Option 1:** 10 minutes
- **Option 2:** 5 minutes
- **Option 3:** 20 minutes

### Testing Steps
1. Load a roadmap
2. Click "Share with Mentor" button
3. On mobile: Verify native share sheet appears
4. On desktop: Verify clipboard copy message
5. Verify URL is correctly copied/shared

---

## Issue #15: SkillGap - "Create Learning Plan" Button

### Location
**File:** `frontend/src/components/SkillGap/SkillGap.jsx`  
**Component:** SkillGap  
**Line:** ~68 (actions section)

### Current Code
```jsx
<button className="btn btn-primary">Create Learning Plan</button>
```

### Problem
- ❌ No `onClick` handler
- ❌ Button does nothing when clicked
- ❌ Feature not fully implemented

### Root Cause
Feature scoped but not implemented. Likely should navigate to Dashboard with pre-filled edit modal.

### Fix
**Option 1:** Navigate to Dashboard (Simplest)
```jsx
import { useNavigate } from 'react-router-dom';

const SkillGap = () => {
  const navigate = useNavigate();

  const handleCreateLearningPlan = () => {
    if (selectedCareer && skillGapData) {
      // Could pass state through navigation or localStorage
      localStorage.setItem('selectedCareerForPlan', selectedCareer);
      navigate('/dashboard');
      // Dashboard would need to detect this and open edit modal
    }
  };

  return (
    <>
      {skillGapData && (
        <div className="actions">
          <button 
            className="btn btn-primary"
            onClick={handleCreateLearningPlan}
          >
            📋 Create Learning Plan
          </button>
          {/* ... */}
        </div>
      )}
    </>
  );
};
```

**Option 2:** Open Dashboard's SkillGapAnalysis in current component
```jsx
import { SkillGapAnalysis } from '../SkillGapAnalysis';

const SkillGap = () => {
  const [showAnalysis, setShowAnalysis] = useState(false);

  const handleCreateLearningPlan = () => {
    setShowAnalysis(true);
  };

  return (
    <>
      {showAnalysis ? (
        <SkillGapAnalysis
          careerField={selectedCareer}
          currentSkills={skillGapData.user_skills}
          requiredSkills={skillGapData.gap_skills}
          onClose={() => setShowAnalysis(false)}
        />
      ) : (
        <div className="skillgap-container">
          {/* ... existing UI ... */}
          {skillGapData && (
            <div className="actions">
              <button 
                className="btn btn-primary"
                onClick={handleCreateLearningPlan}
              >
                📋 Create Learning Plan
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
};
```

**Option 3:** Create interactive plan builder (Most advanced)
```jsx
const [planData, setPlanData] = useState(null);

const handleCreateLearningPlan = () => {
  const plan = {
    career: selectedCareer,
    startDate: new Date(),
    skills: skillGapData.gap_skills.map((skill, idx) => ({
      name: typeof skill === 'string' ? skill : skill.skill,
      importance: skill.importance || 'high',
      estimatedWeeks: 4 + (idx * 2), // Progressive timeline
      status: 'not-started'
    }))
  };
  setPlanData(plan);
};

{planData && (
  <div className="learning-plan">
    <h2>Your {selectedCareer} Learning Plan</h2>
    <div className="plan-items">
      {planData.skills.map((skill, idx) => (
        <div key={idx} className="plan-item">
          <input 
            type="checkbox" 
            defaultChecked={false}
            onChange={(e) => {
              setPlanData(prev => ({
                ...prev,
                skills: prev.skills.map((s, i) => 
                  i === idx ? {...s, status: e.target.checked ? 'completed' : 'not-started'} : s
                )
              }));
            }}
          />
          <span>{skill.name}</span>
          <span className="duration">{skill.estimatedWeeks}w</span>
        </div>
      ))}
    </div>
    <button className="btn btn-primary">Save Plan</button>
  </div>
)}
```

### Recommendation
**Use Option 2:**
- Reuses existing SkillGapAnalysis (DRY principle)
- Provides visual learning path within same component
- Minimal code changes
- User stays in context

### Estimated Effort
- ⏱️ 10-20 minutes
- **Option 1:** 10 minutes
- **Option 2:** 15 minutes
- **Option 3:** 30 minutes

### Code Implementation
```jsx
// Add imports at top
import { SkillGapAnalysis } from '../SkillGapAnalysis';

// Add state
const [showAnalysis, setShowAnalysis] = useState(false);

// Add handler
const handleCreateLearningPlan = () => {
  setShowAnalysis(true);
};

// Update return statement
if (showAnalysis) {
  return (
    <SkillGapAnalysis
      careerField={selectedCareer}
      currentSkills={[]} // Could fetch from userAPI.getProfile()
      requiredSkills={skillGapData.gap_skills || []}
      onClose={() => setShowAnalysis(false)}
    />
  );
}

// Update button in actions section
<button 
  className="btn btn-primary"
  onClick={handleCreateLearningPlan}
>
  📋 Create Learning Plan
</button>
```

---

## Issue #16: SkillGap - "View Roadmap" Button

### Location
**File:** `frontend/src/components/SkillGap/SkillGap.jsx`  
**Component:** SkillGap  
**Line:** ~69 (actions section)

### Current Code
```jsx
<button className="btn btn-secondary">View Roadmap</button>
```

### Problem
- ❌ No `onClick` handler
- ❌ Button does nothing when clicked
- ❌ Should navigate to Roadmap component

### Root Cause
Button added to UI but handler never implemented.

### Fix
**Recommended Implementation:**
```jsx
import { Roadmap } from '../Roadmap/Roadmap';

const SkillGap = () => {
  // Add state
  const [showRoadmap, setShowRoadmap] = useState(false);

  // Add handler
  const handleViewRoadmap = () => {
    setShowRoadmap(true);
  };

  // Update return to show Roadmap modal when needed
  if (showRoadmap) {
    return (
      <Roadmap
        initialCareer={selectedCareer}
        onClose={() => setShowRoadmap(false)}
      />
    );
  }

  // Update button in actions
  return (
    <div className="skillgap-container">
      {/* ... existing content ... */}
      {skillGapData && (
        <div className="actions">
          <button 
            className="btn btn-primary"
            onClick={handleCreateLearningPlan}
          >
            📋 Create Learning Plan
          </button>
          <button 
            className="btn btn-secondary"
            onClick={handleViewRoadmap}
          >
            🗺️ View Roadmap
          </button>
        </div>
      )}
    </div>
  );
};
```

### Estimated Effort
- ⏱️ 5-10 minutes
- Import Roadmap component
- Add state for visibility
- Add handler function
- Add conditional render
- Update button with onClick

### Testing Steps
1. Navigate to SkillGap
2. Select a career
3. Click "Analyze Gap"
4. Click "View Roadmap" button
5. Verify Roadmap component loads
6. Click "Back to Dashboard"
7. Verify return to SkillGap

---

## Summary Implementation Guide

### Quick Fix Steps

1. **CareerRecommendations (Issue #9):** 15 min
   - Add Roadmap import and state
   - Add onClick handler with setShowRoadmap
   - Add conditional render

2. **Roadmap Download (Issue #12):** 5 min (Option 1)
   - Add handleDownloadRoadmap function
   - Update button onClick

3. **Roadmap Share (Issue #13):** 10 min (Option 1)
   - Add handleShareWithMentor function
   - Add error handling

4. **SkillGap Create Plan (Issue #15):** 15 min (Option 2)
   - Import SkillGapAnalysis
   - Add showAnalysis state
   - Add handler and conditional render

5. **SkillGap View Roadmap (Issue #16):** 10 min
   - Import Roadmap
   - Add showRoadmap state
   - Add handler and conditional render

### Total Implementation Time
**50-60 minutes** for all 5 broken buttons

### Testing Validation
```
Issue #9:  ✓ Can navigate to Roadmap from Recommendations
Issue #12: ✓ Can download/print Roadmap
Issue #13: ✓ Can share Roadmap
Issue #15: ✓ Can create learning plan
Issue #16: ✓ Can view Roadmap from SkillGap
```

---

**End of Fix Guide**
