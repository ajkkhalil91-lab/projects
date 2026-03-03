# GPA Calculator Website

A complete GPA Calculator website with user authentication (login, register, forgot password).

## Features
- User Registration
- Login/Logout
- Forgot Password functionality
- GPA Calculator with grade selection
- Responsive design
- Accessible to all users (including those with disabilities)

## Files
- `index.html` - Main landing page
- `login.html` - Login page
- `register.html` - Registration page
- `forgot-password.html` - Password reset page
- `gpa-calculator.html` - GPA Calculator page
- `style.css` - Styles
- `script.js` - JavaScript functionality

## How to Deploy to GitHub Pages

1. **Create a GitHub Repository:**
   - Go to [GitHub](https://github.com)
   - Click "New Repository"
   - Name it `alikhalilgpa` (or your preferred name)
   - Make it Public
   - Click "Create Repository"

2. **Upload Files:**
   - Click "uploading an existing file"
   - Upload all the files from this folder
   - Click "Commit changes"

3. **Enable GitHub Pages:**
   - Go to Repository Settings
   - Click "Pages" on the left sidebar
   - Under "Build and deployment" > "Source", select "Deploy from a branch"
   - Under "Branch", select "main" and folder "/ (root)"
   - Click "Save"
   - Wait 1-2 minutes for deployment

4. **Your website will be live at:**
   `https://alikhalilgpa.github.io/alikhalilgpa`

## Custom Domain (alikhalilgpa.com)

To use your custom domain:

1. Go to your Repository Settings > Pages
2. Under "Custom domain", enter `alikhalilgpa.com`
3. Click "Save"
4. Configure your DNS settings at your domain registrar:
   - Add a CNAME record pointing to `alikhalilgpa.github.io`
   - Or add A records pointing to GitHub's IP addresses

## Note
This website uses localStorage for data storage. For production use, a backend server is recommended for secure user management.
