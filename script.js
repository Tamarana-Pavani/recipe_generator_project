const API_KEY = "AIzaSyCJGB5_n4hUOhgRGd3kyjlG8_7B37T0JlU";

document.addEventListener('DOMContentLoaded', () => {
    // Auth Elements
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterLink = document.getElementById('show-register-form');
    const showLoginLink = document.getElementById('show-login-form');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const loginError = document.getElementById('login-error');
    const registerError = document.getElementById('register-error');
    // Recipe Generation Elements
    const generateBtn = document.getElementById('generate-btn');
    const ingredientsInput = document.getElementById('ingredients');
    const imageInput = document.getElementById('image-input');
    const loadingSpinner = document.querySelector('.loading-spinner');
    const recipeOutput = document.querySelector('.recipe-output');
    const uploadLabel = document.getElementById('upload-label');
    const uploadText = uploadLabel.querySelector('.upload-text');
    const uploadIcon = uploadLabel.querySelector('.upload-icon');
    const recipeGenerator = document.querySelector('.recipe-generator');
    const authSection = document.querySelector('.auth-section');
    const exportBtn = document.getElementById('export-btn');
    const exportAllBtn = document.createElement('button')
    exportAllBtn.textContent = "Export All User Data"
    exportAllBtn.id = 'export-all-btn'
    authSection.appendChild(exportAllBtn)


     // Function to export all user data
     function exportAllUserData() {
        const userData = [["Name", "Username","Heart Problem", "High BP", "Low BP", "Sugar", "Other Health Issues"]];

        for(let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          try {
            const storedUser = localStorage.getItem(key);
            const user = JSON.parse(storedUser);
            if (user && user.healthConditions) {
                userData.push([
                    user.name,
                    user.username,
                    user.healthConditions.heartProblem,
                    user.healthConditions.highBP,
                    user.healthConditions.lowBP,
                    user.healthConditions.sugar,
                    user.healthConditions.other
                ]);
            }
          } catch (e) {
            console.log(e)
          }

        }

          // Create CSV content
        const csvContent = "data:text/csv;charset=utf-8," + userData.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
    
         // Create a download link
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "all_user_data.csv");
        document.body.appendChild(link);
    
         // Simulate click to download
        link.click();
        document.body.removeChild(link);
      }

    // Show and hide auth forms
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        loginError.textContent = '';
        registerError.textContent = '';
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        loginError.textContent = '';
        registerError.textContent = '';

    });
     exportAllBtn.addEventListener('click', () => {
      exportAllUserData()
    })


    // Handle registration
    registerBtn.addEventListener('click', () => {
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;
        const name = document.getElementById('register-name').value;

        const heartProblem = document.getElementById('heart-problem').checked;
        const highBP = document.getElementById('high-bp').checked;
        const lowBP = document.getElementById('low-bp').checked;
        const sugar = document.getElementById('sugar').checked;
        const otherHealth = document.getElementById('other-health').value;

        if (!username || !password || !name) {
            registerError.textContent = "Please fill in all required fields.";
            return;
        }

        if (localStorage.getItem(username)) {
            registerError.textContent = "Username already exists.";
            return;
        }

        const userData = {
            username: username,
            password: password,
            name: name,
            healthConditions: {
                heartProblem: heartProblem,
                highBP: highBP,
                lowBP: lowBP,
                sugar: sugar,
                other: otherHealth
            }
        };

        localStorage.setItem(username, JSON.stringify(userData));
        registerForm.style.display = 'none';
        loginForm.style.display = 'block';
        registerError.textContent = "Registration Successful! Please Login";
    });

    // Handle Login
    loginBtn.addEventListener('click', () => {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        const storedUser = localStorage.getItem(username);


        if (storedUser) {
            const user = JSON.parse(storedUser);

            if (user.password === password) {
                authSection.style.display = 'none';
                recipeGenerator.style.display = 'block';
                 // Store logged in username for export
                 sessionStorage.setItem('loggedInUser', username)
                loginError.textContent = "";

            } else {
                loginError.textContent = 'Invalid password.';
            }
        } else {
            loginError.textContent = 'User not found, register.';
        }
    });

     // Export User data to excel
     exportBtn.addEventListener('click', () => {
        exportUserData();
    });
        
    function exportUserData() {
        const loggedInUser = sessionStorage.getItem('loggedInUser')
        if (!loggedInUser) {
          alert('Please login to export data');
           return;
         }
         const storedUser = localStorage.getItem(loggedInUser)
            const user = JSON.parse(storedUser);
            const userData = [
                ["Name", "Username","Heart Problem", "High BP", "Low BP", "Sugar", "Other Health Issues"],
                [user.name,user.username,
                user.healthConditions.heartProblem,
                user.healthConditions.highBP,
                user.healthConditions.lowBP,
                user.healthConditions.sugar,
                user.healthConditions.other]
            ];
    
        // Create CSV content
        const csvContent = "data:text/csv;charset=utf-8," + userData.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
    
        // Create a download link
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "user_data.csv");
        document.body.appendChild(link);
    
        // Simulate click to download
        link.click();
        document.body.removeChild(link);
    }
        

    generateBtn.addEventListener('click', async () => {
        const ingredients = ingredientsInput.value.trim();
        const imageFile = imageInput.files[0];
        const loggedInUser = sessionStorage.getItem('loggedInUser');

       if (!loggedInUser) {
        alert('Please login first')
        return;
        }

        const storedUser = localStorage.getItem(loggedInUser)
        const user = JSON.parse(storedUser)
        const healthConditions = user.healthConditions
       
        if (!ingredients && !imageFile) {
            alert('Please enter ingredients or upload an image');
            return;
        }

        showLoading();

        try {
            let prompt;
            if (imageFile) {
                // Handle image upload
                const base64Image = await convertImageToBase64(imageFile);
                 const response = await generateRecipeFromImage(base64Image, healthConditions);
                displayRecipe(response);
            } else {
                // Handle text input
                const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`;
                prompt = `Create a delicious recipe using these ingredients: ${ingredients}.Considering these health conditions ${JSON.stringify(healthConditions)}
                Please format the response exactly like this:

Title: [Create a catchy and descriptive name for the recipe]

Description:
[Write a brief, appetizing description of the dish in 2-3 sentences]

Ingredients:
- [List each ingredient with precise measurements]
[Make sure to list ingredients in order of use]

Instructions:
1. [Break down each step in detail]
[Make instructions very clear and beginner-friendly]
[Include cooking times and temperatures where needed]
[Mention visual cues for doneness]

Chef's Tips:
- [Share 2-3 professional tips for best results]
- [Include substitution options if available]
- [Add any special techniques or timing tips]

Serving Suggestions:
- [How to plate and present the dish]
- [What to serve it with]
- [How long it can be stored]

Dietary Information:
- Suitable for: [List who can eat this]
- Not recommended for: [List who should avoid this]
- Calories per serving (approximate):

Difficulty Level: [Easy/Medium/Hard]
Preparation Time: [Include prep and cooking time]
Servings: [Number of people]
note:
  if other than food images are uploaded, then tell them to upload food images only , if persons images are uploaded
  then tell them that you cannot generate food items for those images elaborately
  if sexually suggestive words or images are uploaded then tell them to abstain from uploading
  such images in this site in a very strict tone `;

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: prompt
                            }]
                        }]
                    })
                });

                if (!response.ok) {
                    throw new Error('Failed to generate recipe');
                }

                const data = await response.json();
                if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                    throw new Error('Invalid response format');
                }

                const recipeText = data.candidates[0].content.parts[0].text;
                const recipe = parseRecipe(recipeText);
                displayRecipe(recipe);
            }
        } catch (error) {
            console.error('Error:', error);
            alert(`Failed to generate recipe. Please try again. Error: ${error.message}`);
        } finally {
            hideLoading();
        }
    });

    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            uploadLabel.classList.add('has-image');
            uploadIcon.textContent = '✅';
            uploadText.textContent = file.name;
        } else {
            uploadLabel.classList.remove('has-image');
            uploadIcon.textContent = '📸';
            uploadText.textContent = 'Upload a photo of your ingredients';
        }
    });

    async function convertImageToBase64(file) {
       try {
            console.log('Starting image conversion...');
            console.log('Image file:', file.name, 'Size:', file.size, 'Type:', file.type);
            
            if (!file.type.startsWith('image/')) {
                throw new Error('Invalid file type. Please upload an image.');
            }
            if(file.size > 4 * 1024 * 1024) {
                  throw new Error('File size too large. Max size is 4 MB.')
            }

            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                
                reader.onload = () => {
                    console.log('Image successfully converted to base64');
                    const base64String = reader.result.split(',')[1];
                    console.log('Base64 string: ', base64String.substring(0, 100) + '...');
                    resolve(base64String);
                };
                
                reader.onerror = (error) => {
                    console.error('Error reading file:', error);
                    reject(new Error('Failed to read image file'));
                };
                
                reader.readAsDataURL(file);
            });
        } catch (error) {
            console.error('Image conversion error:', error);
            throw new Error(`Image conversion failed: ${error.message}`);
        }
    }

    async function generateRecipeFromImage(base64Image, healthConditions) {
        try {
            console.log('Starting image recipe generation...');
            const url = 'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=' + API_KEY;
            
            // Validate base64Image
            if (!base64Image) {
                throw new Error('No image data provided');
            }
            
            console.log('Preparing API request...');
             const requestBody = {
                contents: [{
                    parts: [
                        {
                            text: `Look at this image of ingredients and create a recipe. Take into account these health conditions: ${JSON.stringify(healthConditions)} Format your response exactly like this:\n\nTitle: [Recipe Name]\n\nDescription: [Brief description]\n\nIngredients:\n- [List ingredients with measurements]\n\nInstructions:\n1. [Detailed steps]\n\nChef's Tips:\n- [Professional tips]\n\nServing Suggestions:\n- [Serving ideas]\n\nDietary Information:\n- Suitable for: [Who can eat this]\n- Avoid: [Who should avoid this]\n\nDifficulty Level: [Easy/Medium/Hard]\nPreparation Time: [Time]\nServings: [Number]`
                        },
                        {
                            inline_data: {
                                mime_type: "image/webp",
                                data: base64Image
                            }
                        }
                    ]
                }],
                safety_settings: {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_NONE"
                },
                generation_config: {
                    temperature: 0.7,
                    topP: 0.8,
                    topK: 40
                }
            };

            console.log('Sending request to Gemini API...');
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            console.log('Response status:', response.status);
            const responseData = await response.json();
            console.log('Response data:', responseData);

            if (!response.ok) {
                  const error =  `API Error (${response.status}): ${responseData.error?.message || 'Unknown error'}`
                console.error(error)
                throw new Error(error);
            }

            if (!responseData.candidates || !responseData.candidates[0] || !responseData.candidates[0].content) {
                throw new Error('Invalid response format from API');
            }

            console.log('Successfully generated recipe from image');
            return parseRecipe(responseData.candidates[0].content.parts[0].text);
        } catch (error) {
            console.error('Detailed error:', error);
            throw new Error(`Recipe generation failed: ${error.message}`);
        }
    }

    function parseRecipe(text) {
        const recipe = {
            title: '',
            description: '',
            ingredients: [],
            instructions: [],
            chefTips: [],
            servingSuggestions: [],
            canEat: '',
            shouldAvoid: '',
            difficultyLevel: '',
            preparationTime: '',
            servings: ''
        };

        const lines = text.split('\n');
        let currentSection = '';

        lines.forEach(line => {
            const trimmedLine = line.trim();
            if (!trimmedLine) return;

            if (trimmedLine.startsWith('Title:')) {
                recipe.title = trimmedLine.replace('Title:', '').trim();
            } else if (trimmedLine === 'Description:') {
                currentSection = 'description';
            } else if (trimmedLine === 'Ingredients:') {
                currentSection = 'ingredients';
            } else if (trimmedLine === 'Instructions:') {
                currentSection = 'instructions';
            } else if (trimmedLine === 'Chef\'s Tips:') {
                currentSection = 'chefTips';
            } else if (trimmedLine === 'Serving Suggestions:') {
                currentSection = 'servingSuggestions';
            } else if (trimmedLine === 'Dietary Information:') {
                currentSection = 'dietary';
            } else if (trimmedLine.startsWith('-') && currentSection === 'ingredients') {
                recipe.ingredients.push(trimmedLine.substring(1).trim());
            } else if (trimmedLine.match(/^\d+\./) && currentSection === 'instructions') {
                recipe.instructions.push(trimmedLine.replace(/^\d+\.\s*/, ''));
            } else if (trimmedLine.startsWith('-') && currentSection === 'chefTips') {
                recipe.chefTips.push(trimmedLine.substring(1).trim());
            } else if (trimmedLine.startsWith('-') && currentSection === 'servingSuggestions') {
                recipe.servingSuggestions.push(trimmedLine.substring(1).trim());
            } else if (currentSection === 'dietary') {
                if (trimmedLine.toLowerCase().includes('suitable for:') || 
                    trimmedLine.toLowerCase().includes('who can eat')) {
                    recipe.canEat = trimmedLine.split(':')[1].trim();
                } else if (trimmedLine.toLowerCase().includes('avoid:') || 
                          trimmedLine.toLowerCase().includes('who should avoid')) {
                    recipe.shouldAvoid = trimmedLine.split(':')[1].trim();
                }
            } else if (currentSection === 'description') {
                recipe.description += trimmedLine + '\n';
            } else if (trimmedLine.startsWith('Difficulty Level:')) {
                recipe.difficultyLevel = trimmedLine.replace('Difficulty Level:', '').trim();
            } else if (trimmedLine.startsWith('Preparation Time:')) {
                recipe.preparationTime = trimmedLine.replace('Preparation Time:', '').trim();
            } else if (trimmedLine.startsWith('Servings:')) {
                recipe.servings = trimmedLine.replace('Servings:', '').trim();
            }
        });

        return recipe;
    }

    function displayRecipe(recipe) {
        document.getElementById('recipe-title').textContent = recipe.title;
        document.getElementById('recipe-description').textContent = recipe.description;
        
        const ingredientsList = document.getElementById('ingredients-list');
        ingredientsList.innerHTML = recipe.ingredients
            .map(ingredient => `<li>${ingredient}</li>`)
            .join('');
        
        const instructionsList = document.getElementById('instructions-list');
        instructionsList.innerHTML = recipe.instructions
            .map(instruction => `<li>${instruction}</li>`)
            .join('');

        const chefTipsList = document.getElementById('chef-tips-list');
        chefTipsList.innerHTML = recipe.chefTips
            .map(tip => `<li>${tip}</li>`)
            .join('');

        const servingSuggestionsList = document.getElementById('serving-suggestions-list');
        servingSuggestionsList.innerHTML = recipe.servingSuggestions
            .map(suggestion => `<li>${suggestion}</li>`)
            .join('');

        const canEatList = document.getElementById('can-eat-list');
        const avoidList = document.getElementById('avoid-list');

        canEatList.innerHTML = recipe.canEat.split(',')
            .map(item => `<li>${item.trim()}</li>`)
            .join('');

        avoidList.innerHTML = recipe.shouldAvoid.split(',')
            .map(item => `<li>${item.trim()}</li>`)
            .join('');

        const difficultyLevel = document.getElementById('difficulty-level');
        difficultyLevel.textContent = recipe.difficultyLevel;

        const preparationTime = document.getElementById('preparation-time');
        preparationTime.textContent = recipe.preparationTime;

        const servings = document.getElementById('servings');
        servings.textContent = recipe.servings;
        
        recipeOutput.style.display = 'block';
    }

    function showLoading() {
        loadingSpinner.style.display = 'block';
        recipeOutput.style.display = 'none';
    }

    function hideLoading() {
        loadingSpinner.style.display = 'none';
    }
});