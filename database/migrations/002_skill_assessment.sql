-- Skill Assessment Tables
-- Migration: Add skill assessments and test results tracking

CREATE TABLE IF NOT EXISTS skill_assessments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  skill_category VARCHAR(100),
  difficulty_level VARCHAR(50),
  total_questions INT NOT NULL,
  passing_score INT DEFAULT 70,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  id SERIAL PRIMARY KEY,
  assessment_id INT NOT NULL,
  question_number INT NOT NULL,
  question_text TEXT NOT NULL,
  question_type VARCHAR(50), -- 'multiple_choice', 'true_false', 'practical'
  option_a VARCHAR(255),
  option_b VARCHAR(255),
  option_c VARCHAR(255),
  option_d VARCHAR(255),
  correct_answer VARCHAR(50),
  explanation TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (assessment_id) REFERENCES skill_assessments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_assessment_results (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  assessment_id INT NOT NULL,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  percentage DECIMAL(5,2),
  passed BOOLEAN DEFAULT FALSE,
  time_taken_minutes INT,
  answers_json JSONB, -- Store user answers for review
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assessment_id) REFERENCES skill_assessments(id) ON DELETE CASCADE
);

CREATE INDEX idx_user_assessment_results ON user_assessment_results(user_id);
CREATE INDEX idx_assessment_results ON user_assessment_results(assessment_id);

-- Seed initial assessments for each career path
INSERT INTO skill_assessments (name, description, skill_category, difficulty_level, total_questions, passing_score) VALUES
  ('JavaScript Fundamentals', 'Test your knowledge of JavaScript basics, variables, functions, and DOM manipulation', 'Software Engineer', 'Beginner', 10, 70),
  ('React.js Assessment', 'Evaluate your React components, hooks, and state management skills', 'Software Engineer', 'Intermediate', 15, 70),
  ('Python Basics', 'Assess Python fundamentals including data types, loops, and functions', 'Data Scientist', 'Beginner', 12, 70),
  ('SQL Query Test', 'Test SQL knowledge including JOINs, aggregations, and complex queries', 'Data Science & Analytics', 'Intermediate', 10, 70),
  ('Data Science Concepts', 'Evaluate understanding of statistics, ML concepts, and data analysis', 'Data Scientist', 'Intermediate', 15, 70),
  ('Product Management Fundamentals', 'Test product roadmapping, prioritization, and user research knowledge', 'Product Manager', 'Beginner', 12, 70),
  ('DevOps & Docker', 'Assess Docker, containerization, and CI/CD pipeline knowledge', 'DevOps Engineer', 'Intermediate', 10, 70),
  ('System Design', 'Evaluate understanding of scalable system architecture and design patterns', 'Software Engineer', 'Expert', 12, 70);

-- Sample questions for JavaScript Fundamentals
INSERT INTO assessment_questions (assessment_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer, explanation) VALUES
  (1, 1, 'What does JSON stand for?', 'multiple_choice', 'Java Source Overall Notation', 'JavaScript Object Notation', 'Java Serialized Object Nomenclature', 'JavaScript Online Notation', 'B', 'JSON stands for JavaScript Object Notation. It''s a lightweight data interchange format widely used in web development.'),
  (1, 2, 'Which method adds one or more elements to the end of an array?', 'multiple_choice', 'push()', 'pop()', 'shift()', 'unshift()', 'A', 'The push() method adds one or more elements to the end of an array and returns the new length of the array.'),
  (1, 3, 'What is the correct way to declare a variable in JavaScript?', 'multiple_choice', 'var myVar = 10;', 'let myVar = 10;', 'const myVar = 10;', 'All of the above', 'D', 'All three (var, let, and const) are valid ways to declare variables in JavaScript, each with different scoping rules.'),
  (1, 4, 'Arrow functions were introduced in which ES version?', 'multiple_choice', 'ES5', 'ES6', 'ES7', 'ES8', 'B', 'Arrow functions (=>) were introduced in ES6 (ECMAScript 2015) and provide a concise syntax for writing functions.'),
  (1, 5, 'What will be the output of: console.log(typeof NaN)?', 'multiple_choice', 'NaN', 'undefined', 'number', 'string', 'C', 'typeof NaN returns "number" because NaN (Not-a-Number) is actually a special number type value in JavaScript.'),
  (1, 6, 'Which keyword is used to store a value that cannot be changed?', 'multiple_choice', 'var', 'let', 'const', 'static', 'C', 'The const keyword declares a block-scoped variable that cannot be reassigned or redeclared.'),
  (1, 7, 'What does the ===operator check?', 'multiple_choice', 'Equality', 'Strict equality (value and type)', 'Assignment', 'Comparison', 'B', '=== checks for strict equality, comparing both the value and data type. == only compares values.'),
  (1, 8, 'How do you create an object in JavaScript?', 'multiple_choice', 'let obj = {}', 'let obj = new Object()', 'Both A & B', 'Object.create()', 'C', 'Objects can be created using object literal syntax {} or the Object constructor, and Object.create() is another method.'),
  (1, 9, 'What is the purpose of the .map() method?', 'multiple_choice', 'Find an element', 'Transform array elements', 'Filter array elements', 'Sort array elements', 'B', '.map() transforms each element of an array using a callback function and returns a new array with the transformed elements.'),
  (1, 10, 'Which is the correct way to add a comment in JavaScript?', 'multiple_choice', '/* comment */', '// comment', 'Both A & B', '<!-- comment -->', 'C', 'Both /* */ for multi-line comments and // for single-line comments are valid in JavaScript.');

-- Sample questions for Python Basics  
INSERT INTO assessment_questions (assessment_id, question_number, question_text, question_type, option_a, option_b, option_c, option_d, correct_answer, explanation) VALUES
  (3, 1, 'Which of the following is a mutable data type in Python?', 'multiple_choice', 'Tuple', 'String', 'List', 'Integer', 'C', 'Lists are mutable, meaning their elements can be changed after creation. Tuples, strings, and integers are immutable.'),
  (3, 2, 'What does the len() function do?', 'multiple_choice', 'Deletes an item', 'Returns the length of an object', 'Defines a new variable', 'Creates a list', 'B', 'len() returns the number of items in an object like strings, lists, tuples, and dictionaries.'),
  (3, 3, 'How do you start a comment in Python?', 'multiple_choice', '/*', '//', '#', '--', 'C', 'The hash symbol (#) is used to start a comment in Python that extends to the end of the line.'),
  (3, 4, 'What is the output of print(2 ** 3)?', 'multiple_choice', '6', '8', '5', '9', 'B', '** is the exponentiation operator. 2 ** 3 means 2 raised to the power of 3, which equals 8.'),
  (3, 5, 'Which keyword is used to create a function?', 'multiple_choice', 'function', 'def', 'define', 'func', 'B', 'The def keyword is used to define a function in Python.'),
  (3, 6, 'What will be the output of: 5 / 2 in Python 3?', 'multiple_choice', '2', '2.5', '2.0', 'Error', 'B', 'In Python 3, the / operator performs true division and returns 2.5. In Python 2, it would return 2 (integer division).'),
  (3, 7, 'How do you check if a key exists in a dictionary?', 'multiple_choice', 'if dict[key]:', 'if key in dict:', 'if dict.contains(key):', 'if exists(key):', 'B', 'The "in" operator is used to check if a key exists in a dictionary in Python.'),
  (3, 8, 'What does the range() function return?', 'multiple_choice', 'A list of numbers', 'A sequence object', 'A generator', 'A tuple of numbers', 'B', 'range() returns a sequence object (immutable sequence type) representing an arithmetic progression of integers.'),
  (3, 9, 'Which method is used to add an item to a list?', 'multiple_choice', 'add()', 'append()', 'insert()', 'Both B and C', 'D', 'append() adds an item at the end, and insert() adds an item at a specific position in a list.'),
  (3, 10, 'What is a lambda function in Python?', 'multiple_choice', 'A regular function', 'A function that must return a lambda', 'An anonymous function', 'A built-in function module', 'C', 'Lambda functions are small anonymous functions created with the lambda keyword, used for short, simple operations.');
