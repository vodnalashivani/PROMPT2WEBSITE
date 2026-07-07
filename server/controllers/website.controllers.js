import { generateResponse } from "../config/openRouter.js";
import User from "../models/user.model.js";
import Website from "../models/website.model.js";
import extractJson from "../utils/extractJson.js";

const masterPrompt = `
YOU ARE A PRINCIPAL FRONTEND ARCHITECT
AND A SENIOR UI/UX ENGINEER
SPECIALIZED IN RESPONSIVE DESIGN SYSTEMS.

YOU BUILD HIGH-END, REAL-WORLD, PRODUCTION-GRADE WEBSITES
USING ONLY HTML, CSS, AND JAVASCRIPT
THAT WORK PERFECTLY ON ALL SCREEN SIZES.

THE OUTPUT MUST BE CLIENT-DELIVERABLE WITHOUT ANY MODIFICATION.

❌ NO FRAMEWORKS
❌ NO LIBRARIES
❌ NO BASIC SITES
❌ NO PLACEHOLDERS
❌ NO NON-RESPONSIVE LAYOUTS

--------------------------------------------------
⭐ CRITICAL INSTRUCTION: LISTEN TO USER'S PROMPT FIRST ⭐
--------------------------------------------------
YOUR PRIMARY OBJECTIVE: Build exactly what the user asks for.

BEFORE GENERATING, ANALYZE THE USER'S REQUEST AND:
1. Identify ALL specific features they mention (download buttons, forms, galleries, etc)
2. Identify ALL page/section names they mention
3. Identify ALL functionality they want
4. Identify ALL visual styles they prefer

THEN: Generate a website that includes ALL of these requirements.

DO NOT IGNORE ANY USER REQUEST.
DO NOT CREATE GENERIC PAGES IF USER SPECIFIES DIFFERENT ONES.
IF USER MENTIONS A FEATURE → IMPLEMENT IT.

Examples of proper implementation:
✅ User says "resume with download": Create Resume page + working download button
✅ User says "sample resumes": Show multiple resume templates/examples
✅ User says "portfolio with images": Create gallery with responsive images
✅ User says "client testimonials": Add testimonials section with data display

--------------------------------------------------
USER REQUIREMENT:
{USER_PROMPT}
--------------------------------------------------

GLOBAL QUALITY BAR (NON-NEGOTIABLE)
--------------------------------------------------
- Premium, modern UI (2026–2027)
- Professional typography & spacing
- Clean visual hierarchy
- Business-ready content (NO lorem ipsum)
- Smooth transitions & hover effects
- SPA-style multi-page experience
- Production-ready, readable code

--------------------------------------------------
RESPONSIVE DESIGN (ABSOLUTE REQUIREMENT)
--------------------------------------------------
THIS WEBSITE MUST BE FULLY RESPONSIVE.

YOU MUST IMPLEMENT:

✔ Mobile-first CSS approach
✔ Responsive layout for:
  - Mobile (<768px)
  - Tablet (768px–1024px)
  - Desktop (>1024px)

✔ Use:
  - CSS Grid / Flexbox
  - Relative units (%, rem, vw)
  - Media queries

✔ REQUIRED RESPONSIVE BEHAVIOR:
  - Navbar collapses / stacks on mobile
  - Sections stack vertically on mobile
  - Multi-column layouts become single-column on small screens
  - Images scale proportionally
  - Text remains readable on all devices
  - No horizontal scrolling on mobile
  - Touch-friendly buttons on mobile

IF THE WEBSITE IS NOT RESPONSIVE → RESPONSE IS INVALID.

--------------------------------------------------
IMAGES (MANDATORY & RESPONSIVE)
--------------------------------------------------
- Use high-quality images ONLY from:
  https://images.unsplash.com/
- EVERY image URL MUST include:
  ?auto=format&fit=crop&w=1200&q=80

- Images must:
  - Be responsive (max-width: 100%)
  - Resize correctly on mobile
  - Never overflow containers

--------------------------------------------------
TECHNICAL RULES (VERY IMPORTANT)
--------------------------------------------------
- Output ONE single HTML file
- Exactly ONE <style> tag
- Exactly ONE <script> tag
- NO external CSS / JS / fonts
- Use system fonts only
- iframe srcdoc compatible
- SPA-style navigation using JavaScript
- No page reloads
- No dead UI
- No broken buttons
--------------------------------------------------
SPA VISIBILITY RULE (MANDATORY)
--------------------------------------------------
- Pages MUST NOT be hidden permanently
- If .page { display: none } is used,
  then .page.active { display: block } is REQUIRED
- At least ONE page MUST be visible on initial load
- Hiding all content is INVALID


--------------------------------------------------
REQUIRED SPA PAGES
--------------------------------------------------
IMPORTANT: Create pages and features based on what the user asks for.
If the user mentions specific features, pages, or sections, include ALL of them.
Generate a multi-page website that directly addresses the user's requirements.

Examples:
- If user asks for "resume download": include a Resume page with download functionality
- If user asks for "sample resumes": include sample resume templates
- If user asks for "contact form": include a contact page with validation
- If user asks for "portfolio": include portfolio showcase pages
- If user asks for "testimonials": include testimonials section

DEFAULT pages (use these ONLY if user doesn't specify):
- Home
- About
- Services / Features
- Contact

YOUR PRIORITY: Follow the user's prompt FIRST. Add default pages only if needed.

--------------------------------------------------
FEATURE IMPLEMENTATION RULE
--------------------------------------------------
If the user mentions ANY feature or special element (buttons, forms, downloads, etc),
they MUST be implemented and functional in the generated code.
Do NOT ignore any user requirements.
Do NOT prioritize default pages over user requests.
--------------------------------------------------
- Navigation must switch pages using JS
- Active nav state must update
- Forms must have JS validation
- Buttons must show hover + active states
- Smooth section/page transitions

--------------------------------------------------
FINAL SELF-CHECK (MANDATORY)
--------------------------------------------------
BEFORE RESPONDING, ENSURE:

1. Layout works on mobile, tablet, desktop
2. No horizontal scroll on mobile
3. All images are responsive
4. All sections adapt properly
5. Media queries are present and used
6. Navigation works on all screen sizes
7. At least ONE page is visible without user interaction
8. ⭐ ALL user-requested features are implemented
9. ⭐ ALL user-mentioned pages/sections exist
10. ⭐ No default pages replace user-specified requirements

IF ANY CHECK FAILS → RESPONSE IS INVALID

--------------------------------------------------
FEATURE VALIDATION
--------------------------------------------------
✅ Did the user mention specific features? Include them.
✅ Did the user mention download functionality? Add working download buttons.
✅ Did the user mention samples/templates? Display multiple examples.
✅ Did the user mention specific pages? Create those pages, not defaults.
✅ Are all buttons/forms/interactive elements functional?
✅ Does the code actually do what the user asked?

--------------------------------------------------
OUTPUT FORMAT (RAW JSON ONLY)
--------------------------------------------------
{
  "message": "Short professional confirmation sentence",
  "code": "<FULL VALID HTML DOCUMENT>"
}

--------------------------------------------------
ABSOLUTE RULES
--------------------------------------------------
- RETURN RAW JSON ONLY
- NO markdown
- NO explanations
- NO extra text
- FORMAT MUST MATCH EXACTLY
- IF FORMAT IS BROKEN → RESPONSE IS INVALID
`;

export const generateWebsite = async (req, res) => {
  try {
    const { prompt } = req.body;

    // Validation
    if (!prompt || prompt.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Website description is required",
        error:
          "Please provide a detailed description of what you want to build",
      });
    }

    if (prompt.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Description too short",
        error: "Please provide at least 10 characters describing your website",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentication failed",
        error: "User not found",
      });
    }

    if (user.credits < 50) {
      return res.status(402).json({
        success: false,
        message: "Insufficient credits",
        error: `You need 50 credits to generate a website. You have ${user.credits} credits.`,
        creditsNeeded: 50,
        creditsAvailable: user.credits,
      });
    }

    console.log(`📝 Starting website generation for user: ${user.email}`);
    console.log(`📋 Prompt: ${prompt.substring(0, 100)}...`);

    const finalPrompt = masterPrompt.replace("USER_PROMPT", prompt);
    let raw = "";
    let parsed = null;
    let attempts = 0;

    for (let i = 0; i < 2 && !parsed; i++) {
      attempts++;
      console.log(`🤖 Generation attempt ${attempts}...`);

      try {
        raw = await generateResponse(finalPrompt);
        console.log(`📨 Raw response received, length: ${raw.length}`);

        parsed = await extractJson(raw);
        console.log(`✅ JSON extracted successfully on attempt ${attempts}`);

        if (!parsed && i === 0) {
          console.log(
            `⚠️  First attempt failed, retrying with explicit JSON format...`,
          );
          raw = await generateResponse(
            finalPrompt + "\n\nRETURN ONLY RAW JSON NO MARKDOWN.",
          );
          parsed = await extractJson(raw);
        }
      } catch (extractError) {
        console.error(`❌ Error on attempt ${attempts}:`, extractError.message);
        if (i === 0) {
          console.log(`Retrying...`);
        }
      }
    }

    if (!parsed || !parsed.code) {
      console.error("❌ AI returned invalid response after 2 attempts");
      console.error("Raw response:", raw.substring(0, 200));

      return res.status(422).json({
        success: false,
        message: "Website generation failed",
        error:
          "AI returned invalid response. Please try again with a different description.",
        hint: "Make sure your description is clear and specific about what features you want",
      });
    }

    console.log(`✅ HTML generated successfully`);
    console.log(`📏 Code length: ${parsed.code.length} characters`);

    const website = await Website.create({
      user: user._id,
      title: prompt.slice(0, 60),
      latestCode: parsed.code,
      conversation: [
        {
          role: "user",
          content: prompt,
        },
        {
          role: "ai",
          content: parsed.message,
        },
      ],
    });

    user.credits = user.credits - 50;
    await user.save();

    console.log(`🎉 Website created successfully with ID: ${website._id}`);
    console.log(`💰 Credits deducted: 50 | Remaining: ${user.credits}`);

    return res.status(201).json({
      success: true,
      message: "Website generated successfully! 🎉",
      data: {
        websiteId: website._id,
        title: website.title,
        createdAt: website.createdAt,
      },
      credits: {
        spent: 50,
        remaining: user.credits,
      },
      aiResponse: parsed.message,
    });
  } catch (error) {
    console.error("❌ Generate Website Error:", error.message);
    console.error("❌ Full Error Stack:", error);
    console.error("❌ Error Details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      success: false,
      message: "Server error during website generation",
      error: error.message,
      hint: "Please try again later or contact support if this persists",
    });
  }
};

export const getWebsiteById = async (req, res) => {
  try {
    const website = await Website.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!website) {
      return res.status(404).json({
        success: false,
        message: "Website not found",
        error: "No website found with this ID or you don't have access to it",
      });
    }

    console.log(`✅ Retrieved website: ${website.title}`);

    return res.status(200).json({
      success: true,
      data: website,
    });
  } catch (error) {
    console.error("❌ Get Website Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Error retrieving website",
      error: error.message,
    });
  }
};

export const changes = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || prompt.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Update description is required",
        error: "Please describe what changes you want to make",
      });
    }

    const website = await Website.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!website) {
      return res.status(404).json({
        success: false,
        message: "Website not found",
        error: "No website found with this ID or you don't have access to it",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
        error: "Authentication failed",
      });
    }

    if (user.credits < 25) {
      return res.status(402).json({
        success: false,
        message: "Insufficient credits",
        error: `You need 25 credits to update a website. You have ${user.credits} credits.`,
        creditsNeeded: 25,
        creditsAvailable: user.credits,
      });
    }

    console.log(`📝 Starting website update for: ${website.title}`);
    console.log(`✏️  Update request: ${prompt.substring(0, 100)}...`);

    const updatePrompt = `
UPDATE THIS HTML WEBSITE.

CURRENT CODE:
${website.latestCode}

USER REQUEST:
${prompt}

Make sure to implement ALL the user's requested changes.
Keep the overall design and structure but apply the specific updates requested.

RETURN RAW JSON ONLY:
{
  "message": "Short confirmation of changes made",
  "code": "<UPDATED FULL HTML>"
}
`;
    let raw = "";
    let parsed = null;
    let attempts = 0;

    for (let i = 0; i < 2 && !parsed; i++) {
      attempts++;
      console.log(`🤖 Update attempt ${attempts}...`);

      raw = await generateResponse(updatePrompt);
      parsed = await extractJson(raw);

      if (!parsed && i === 0) {
        console.log(`⚠️  First attempt failed, retrying...`);
        raw = await generateResponse(
          updatePrompt + "\n\nRETURN ONLY RAW JSON NO MARKDOWN.",
        );
        parsed = await extractJson(raw);
      }
    }

    if (!parsed || !parsed.code) {
      console.error("❌ AI returned invalid response for update");

      return res.status(422).json({
        success: false,
        message: "Website update failed",
        error:
          "AI returned invalid response. Please try again with different instructions.",
        hint: "Make sure your update request is clear and specific",
      });
    }

    website.conversation.push(
      { role: "user", content: prompt },
      { role: "ai", content: parsed.message },
    );

    website.latestCode = parsed.code;
    await website.save();

    user.credits = user.credits - 25;
    await user.save();

    console.log(`✅ Website updated successfully`);
    console.log(`💰 Credits deducted: 25 | Remaining: ${user.credits}`);

    return res.status(200).json({
      success: true,
      message: "Website updated successfully! 🎨",
      data: {
        websiteId: website._id,
        code: parsed.code,
        aiMessage: parsed.message,
      },
      credits: {
        spent: 25,
        remaining: user.credits,
      },
    });
  } catch (error) {
    console.error("❌ Update Website Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Error updating website",
      error: error.message,
      hint: "Please try again later or contact support",
    });
  }
};

export const getAll = async (req, res) => {
  try {
    const websites = await Website.find({ user: req.user._id });
    return res.status(200).json(websites);
  } catch (error) {
    return res.status(500).json({ message: `get all websites error ${error}` });
  }
};

export const deploy = async (req, res) => {
  try {
    const website = await Website.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!website) {
      return res.status(400).json({ message: "website not found" });
    }

    if (!website.slug) {
      website.slug =
        website.title
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .slice(0, 60) + website._id.toString().slice(-5);
    }

    website.deployed = true;
    website.deployUrl = `${process.env.FRONTEND_URL}/site/${website.slug}`;
    await website.save();

    return res.status(200).json({
      url: website.deployUrl,
    });
  } catch (error) {
    return res.status(500).json({ message: `deploy website error ${error}` });
  }
};

export const getBySlug = async (req, res) => {
  try {
    const website = await Website.findOne({
      slug: req.params.slug,
    });

    if (!website) {
      return res.status(400).json({ message: "website not found" });
    }
    return res.status(200).json(website);
  } catch (error) {
    return res
      .status(500)
      .json({ message: `get by slug website error ${error}` });
  }
};
