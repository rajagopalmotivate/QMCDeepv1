
import { GoogleGenAI, Type, Schema, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { SimulationParams, SimulationResult, OptimizationResult, DiscussionQuery, DiscussionResponse } from '../types';
import { MOLECULE_PRESETS } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using gemini-3-pro-preview for complex STEM tasks and robust JSON generation
const MODEL_ID = "gemini-3-pro-preview"; 

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH }
];

const cleanJson = (text: string) => {
  if (!text) return "";
  // Remove markdown code blocks if present
  let cleaned = text.replace(/```json\s*/g, "").replace(/```\s*$/g, "");
  return cleaned.trim();
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    pythonCode: {
      type: Type.STRING,
      description: "The complete, executable Python script using PyScF (and DM21 if selected) to perform the scan and analyze orbitals.",
    },
    explanation: {
      type: Type.STRING,
      description: "A brief summary of the simulation.",
    },
    structureXYZ: {
      type: Type.STRING,
      description: "The XYZ format string for the equilibrium geometry.",
    },
    scanStructures: {
      type: Type.OBJECT,
      description: "Geometries at the start and end of the scan for visualization interpolation.",
      properties: {
        startXYZ: { type: Type.STRING, description: "XYZ string at the minimum scan distance." },
        endXYZ: { type: Type.STRING, description: "XYZ string at the maximum scan distance." }
      },
      required: ["startXYZ", "endXYZ"]
    },
    estimatedData: {
      type: Type.ARRAY,
      description: "Estimated potential energy surface data. Provide at least 10 data points.",
      items: {
        type: Type.OBJECT,
        properties: {
          distance: { type: Type.NUMBER, description: "Scan coordinate value (Bond length in Angstroms)" },
          energy: { type: Type.NUMBER, description: "Total Energy in Hartrees" },
        },
        required: ["distance", "energy"],
      },
    },
    homoLumo: {
      type: Type.OBJECT,
      description: "HOMO and LUMO energy levels at equilibrium.",
      properties: {
        homoEnergy: { type: Type.NUMBER },
        lumoEnergy: { type: Type.NUMBER },
        gap: { type: Type.NUMBER },
        orbitals: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              energy: { type: Type.NUMBER },
              occupation: { type: Type.NUMBER },
              label: { type: Type.STRING },
            },
            required: ["id", "energy", "occupation", "label"]
          }
        }
      },
      required: ["homoEnergy", "lumoEnergy", "gap", "orbitals"],
    },
    mulliken: {
      type: Type.ARRAY,
      description: "Mulliken population analysis: Charge distribution per atom.",
      items: {
        type: Type.OBJECT,
        properties: {
          symbol: { type: Type.STRING },
          index: { type: Type.NUMBER },
          charge: { type: Type.NUMBER, description: "Net atomic charge" },
          spinDensity: { type: Type.NUMBER }
        },
        required: ["symbol", "index", "charge"]
      }
    },
    hBondAnalysis: {
      type: Type.OBJECT,
      description: "Analysis of Hydrogen Bonding (Module 3 & 4). Distinguish Proper vs Improper H-Bonds.",
      properties: {
        type: { type: Type.STRING, enum: ["Proper", "Improper", "None"] },
        interactionDistance: { type: Type.NUMBER, description: "Equilibrium H...Y distance (Å)" },
        bondLengthChange: { type: Type.NUMBER, description: "Change in X-H bond length (Å). Positive = Elongation (Proper), Negative = Contraction (Improper)" },
        frequencyShift: { type: Type.NUMBER, description: "Vibrational frequency shift (cm^-1). Negative = Red Shift (Proper), Positive = Blue Shift (Improper)" },
        description: { type: Type.STRING, description: "Explanation of why it is Proper or Improper based on the data." },
        keyGeometricParams: { type: Type.STRING, description: "Detailed text listing bond angles and lengths involved in the interaction." }
      },
      required: ["type", "interactionDistance", "bondLengthChange", "frequencyShift", "description", "keyGeometricParams"]
    },
    moVisualAnalysis: {
      type: Type.OBJECT,
      description: "Qualitative visual description of orbitals (Module 5).",
      properties: {
        homoDescription: { type: Type.STRING, description: "Visual description of HOMO orientation/lobes." },
        lumoDescription: { type: Type.STRING, description: "Visual description of LUMO orientation/lobes." },
        densityAnalysis: { type: Type.STRING, description: "Analysis of electron density redistribution upon complex formation." }
      },
      required: ["homoDescription", "lumoDescription", "densityAnalysis"]
    },
    hessian: {
      type: Type.OBJECT,
      description: "Vibrational frequency analysis (Hessian) at equilibrium.",
      properties: {
        modes: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              index: { type: Type.NUMBER },
              frequency: { type: Type.NUMBER, description: "Frequency in cm^-1" },
              intensity: { type: Type.NUMBER, description: "IR Intensity in km/mol" },
              symmetry: { type: Type.STRING, description: "Symmetry label if applicable, else 'A'" }
            },
            required: ["index", "frequency", "intensity", "symmetry"]
          }
        },
        zeroPointEnergy: { type: Type.NUMBER, description: "ZPE in Hartree" },
        summary: { type: Type.STRING, description: "Brief analysis of the vibrational modes." }
      },
      required: ["modes", "zeroPointEnergy", "summary"]
    },
    thermodynamics: {
      type: Type.OBJECT,
      description: "Thermodynamic properties at 298.15K.",
      properties: {
        enthalpy: { type: Type.NUMBER, description: "Enthalpy (H) in Hartree" },
        gibbsFreeEnergy: { type: Type.NUMBER, description: "Gibbs Free Energy (G) in Hartree" },
        entropy: { type: Type.NUMBER, description: "Entropy (S) in cal/mol·K" },
        temperature: { type: Type.NUMBER, description: "Temperature (K)" }
      },
      required: ["enthalpy", "gibbsFreeEnergy", "entropy", "temperature"]
    },
    dipole: {
      type: Type.OBJECT,
      description: "Electric Dipole Moment (Debye).",
      properties: {
        total: { type: Type.NUMBER, description: "Total dipole magnitude in Debye" },
        components: {
          type: Type.OBJECT,
          properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER }, z: { type: Type.NUMBER } },
          required: ["x", "y", "z"]
        }
      },
      required: ["total", "components"]
    },
    moAnalysis: {
      type: Type.STRING,
      description: "Short analysis of orbitals.",
    },
    scientificReport: {
      type: Type.OBJECT,
      description: "A structured scientific report mimicking a research paper.",
      properties: {
        title: { type: Type.STRING },
        abstract: { type: Type.STRING },
        sections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING, description: "Markdown content for this section." }
            },
            required: ["title", "content"]
          }
        },
        tables: {
          type: Type.ARRAY,
          description: "Data tables to include in the report.",
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              headers: { type: Type.ARRAY, items: { type: Type.STRING } },
              rows: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING }
                } 
              }
            },
            required: ["title", "headers", "rows"]
          }
        },
        references: {
          type: Type.ARRAY,
          items: { type: Type.STRING, description: "Citation strings for relevant research papers." }
        }
      },
      required: ["title", "abstract", "sections", "tables", "references"]
    }
  },
  required: ["pythonCode", "explanation", "structureXYZ", "scanStructures", "estimatedData", "homoLumo", "mulliken", "hBondAnalysis", "moVisualAnalysis", "hessian", "thermodynamics", "dipole", "moAnalysis", "scientificReport"],
};

const optimizationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    initialXYZ: { type: Type.STRING, description: "The starting geometry in XYZ format." },
    optimizedXYZ: { type: Type.STRING, description: "The final optimized geometry in XYZ format." },
    energyChange: { type: Type.NUMBER, description: "Difference between final and initial energy in Hartree." },
    steps: { type: Type.NUMBER, description: "Number of optimization steps taken." },
    converged: { type: Type.BOOLEAN, description: "Whether the optimization converged." },
    pythonCode: { type: Type.STRING, description: "The optimization script." }
  },
  required: ["initialXYZ", "optimizedXYZ", "energyChange", "steps", "converged", "pythonCode"]
};

export const generateSimulation = async (params: SimulationParams): Promise<SimulationResult> => {
  let systemDescription = "";
  let scanDescription = "";

  if (params.mode === 'preset' && params.presetId) {
    const preset = MOLECULE_PRESETS.find(p => p.id === params.presetId);
    const presetName = params.customName || (preset ? preset.name : params.presetId);
    systemDescription = `the molecular system: ${presetName}`;
    scanDescription = `scan the primary interaction coordinate implied by the system name (e.g. bond stretch or H-bond distance) from ${params.minDist} to ${params.maxDist} Angstroms.`;
  } else if (params.atom1 && params.atom2) {
    systemDescription = `the diatomic molecule ${params.atom1.symbol}-${params.atom2.symbol}`;
    scanDescription = `scan the bond length from ${params.minDist} to ${params.maxDist} Angstroms.`;
  } else {
    throw new Error("Invalid parameters: missing atoms or preset selection.");
  }

  const commonCode = `
PYSCF_MAX_MEMORY = 111266
  `;

  // Define logic branches with specific user-provided code
  let functionalInstruction = "";
  if (params.functionalType === 'DM21') {
    functionalInstruction = `
      **DM21 Logic (LOGIC 2)**:
      - Import \`density_functional_approximation_dm21 as dm21\`
      - Include this specific function definition in the Python script:
        \`\`\`python
        ${commonCode}
        def SCFenergyFunctionalsbasedonNNGOLD(mol,  NNfunctionals ):
            if mol.spin == 0:
              mf = dft.RKS(mol)
            else:
              mf = dft.UKS(mol)
            mf._numint = dm21.NeuralNumInt(NNfunctionals)
            mf.max_memory = PYSCF_MAX_MEMORY
            mf.conv_tol = 1e-5
            answerNN = mf.kernel()
            return answerNN
        \`\`\`
      - In the scan loop, perform the energy calculation using: \`energy = SCFenergyFunctionalsbasedonNNGOLD(mol, dm21.Functional.${params.functional})\`
    `;
  } else if (params.functionalType === 'CCSDT') {
    functionalInstruction = `
      **CCSD(T) Logic**:
      - Import \`from pyscf import cc, scf\`
      - Include this specific function definition in the Python script:
        \`\`\`python
        ${commonCode}
        def SCFenergybasedonCCSDTGOLD(mol):
          try:
            mf = scf.HF(mol).run()
            mf.max_memory = PYSCF_MAX_MEMORY
            mycc = cc.CCSD(mf).run()
            et = mycc.ccsd_t()
            CCSDTotal = mycc.e_tot + et
          except Exception:
            print('-------CCSDT Error------------ Using CCSD')
            mf = scf.HF(mol).run()
            mf.max_memory = PYSCF_MAX_MEMORY
            mycc = cc.CCSD(mf).run()
            return mycc.e_tot
          return CCSDTotal
        \`\`\`
      - In the scan loop, perform the energy calculation using: \`energy = SCFenergybasedonCCSDTGOLD(mol)\`
    `;
  } else {
    functionalInstruction = `
      **Traditional DFT Logic (LOGIC 1)**:
      - Use standard PySCF syntax.
      - Include this specific function definition in the Python script:
        \`\`\`python
        ${commonCode}
        def SCFenergyFunctionalsbasedonDFTGOLD(mol , functionals ):
          if mol.spin == 0:
            mf = dft.RKS(mol)
          else:
            mf = dft.UKS(mol)
          mf.max_memory = PYSCF_MAX_MEMORY
          mf.xc = functionals
          answerDFT = mf.kernel()
          return answerDFT
        \`\`\`
      - In the scan loop, perform the energy calculation using: \`energy = SCFenergyFunctionalsbasedonDFTGOLD(mol, '${params.functional}')\`
    `;
  }

  // Template handling or Optimized Structure usage
  let geometryInstruction = "";
  if (params.optimizedXYZ) {
    geometryInstruction = `
      **Geometry Source - OPTIMIZED**:
      - The user performed a pre-simulation optimization.
      - Use the following EXACT Optimized XYZ coordinates as the anchor/equilibrium geometry:
        \`\`\`
        ${params.optimizedXYZ}
        \`\`\`
      - **CRITICAL TASK**: You MUST base the PES scan around this optimized structure. 
      - If scanning a bond length, ensure the range [${params.minDist}, ${params.maxDist}] includes this optimized distance, OR adjust the scan to be centered on the optimized bond length if the user's range is far off.
      - Use the optimized structure for all single-point calculations (Hessian, MOs, etc.) unless stepping through the PES.
    `;
  } else if (params.mode === 'preset' && params.atomSpecTemplate) {
    geometryInstruction = `
      **Geometry Construction**:
      - Use the following exact template string to define the molecule's atom coordinates in PySCF:
        \`\`\`
        ${params.atomSpecTemplate}
        \`\`\`
      - The template contains the placeholder \`{bond_length}\`. 
      - In your Python loop, replace \`{bond_length}\` with the current scan distance variable. 
      - If the template contains arithmetic like \`{bond_length} + 1.15\`, ensure your Python code evaluates this expression correctly when constructing the atom string for each step.
    `;
  } else {
    geometryInstruction = `
      - Construct the molecule geometry appropriate for ${systemDescription}.
      - Ensure the scan coordinate varies correctly from ${params.minDist} to ${params.maxDist}.
    `;
  }

  const prompt = `
    You are an expert computational chemist and software engineer.
    
    Task:
    1. Simulate the potential energy surface (PES) for ${systemDescription}.
    2. ${scanDescription} (${params.steps} steps).
    3. Perform a Hessian (Frequency) analysis at the equilibrium geometry.
    4. Estimate thermodynamic properties (Enthalpy, Gibbs Free Energy, Entropy) at 298.15K.
    5. **Mulliken Analysis**: Estimate atomic partial charges.
    6. **H-Bond Analysis**: If this is a Hydrogen-Bonded complex (based on the preset name):
       - Determine if it is a **Proper** or **Improper** (Blue-shifting) Hydrogen Bond.
       - Estimate the change in the X-H bond length compared to monomer.
       - Estimate the vibrational frequency shift (Red vs Blue).
       - If no H-bond, return type="None".
    7. **Orbital Analysis**: Provide qualitative description of HOMO/LUMO orientation.
    8. **Dipole Moment**: Calculate the static electric dipole moment using \`dip_vec = mf.dip_moment()\` (in Debye). Return the X, Y, Z components and the total magnitude.
    9. Generate a "Scientific Report" that mimics a formal research paper section.
    
    Technical Details:
    - Basis Set: ${params.basisSet}
    - Functional Type: ${params.functionalType}
    - Functional/Method: ${params.functional}
    
    Code Requirements:
    - Library: PyScF
    ${functionalInstruction}
    ${geometryInstruction}
    
    Requirements:
    - **Estimated Data**: Realistic energy values (Hartree) for the scan using the specified method.
    - **Hessian**: Estimate the vibrational frequencies (cm^-1) and intensities.
    - **Structure Visualization**: 
      - Return the 'structureXYZ' for the equilibrium geometry.
      - Return 'scanStructures' containing 'startXYZ' (geometry at ${params.minDist} Å) and 'endXYZ' (geometry at ${params.maxDist} Å). Ensure consistent atom ordering.
    
    Output:
    - JSON matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2,
        maxOutputTokens: 8192,
        safetySettings: safetySettings,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini. The model may have blocked the content.");
    
    return JSON.parse(cleanJson(text)) as SimulationResult;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const optimizeGeometry = async (params: SimulationParams, algorithm: string): Promise<OptimizationResult> => {
  // Construct Initial Geometry Prompt
  let initialGeometryDesc = "";
  if (params.mode === 'preset' && params.atomSpecTemplate) {
    // Use the middle of the scan range as a starting guess
    const initialDist = (params.minDist + params.maxDist) / 2;
    initialGeometryDesc = `Use the following template with bond_length = ${initialDist}: \n ${params.atomSpecTemplate}`;
  } else if (params.atom1 && params.atom2) {
    const initialDist = (params.minDist + params.maxDist) / 2;
    initialGeometryDesc = `Diatomic ${params.atom1.symbol}-${params.atom2.symbol} separated by ${initialDist} Angstroms.`;
  }

  const prompt = `
    Perform a geometry optimization for the following system using PySCF.
    
    System: ${initialGeometryDesc}
    Basis Set: ${params.basisSet}
    Functional: ${params.functional}
    
    Optimization Algorithm: ${algorithm}
    
    Task:
    1. Generate the PySCF code to optimize the geometry.
    2. **CRITICAL**: Use the exact syntax for the selected solver:
       - If geomeTRIC: \`mol_eq = mf.Gradients().optimizer(solver='geomeTRIC').kernel()\`
       - If PyBerny: \`mol_eq = mf.Gradients().optimizer(solver='berny').kernel()\`
    3. Simulate the execution and return the initial and optimized XYZ coordinates and the energy change.
    4. Ensure the optimized geometry is physically different from the initial if the starting point is not already the minimum.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: optimizationSchema,
        temperature: 0.2,
        safetySettings: safetySettings,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    return JSON.parse(cleanJson(text)) as OptimizationResult;
  } catch (error) {
    console.error("Optimization Error:", error);
    throw error;
  }
};

export const generateDiscussionAnswer = async (
  query: DiscussionQuery, 
  context: SimulationResult,
  params: SimulationParams
): Promise<DiscussionResponse> => {
  // Summarize context to keep tokens reasonable
  const summaryContext = `
    System: ${params.customName || (params.mode === 'custom' ? `${params.atom1?.symbol}-${params.atom2?.symbol}` : params.presetId)}
    Method: ${params.functionalType} ${params.functional} / ${params.basisSet}
    Key Results:
    - Energy Gap: ${context.homoLumo.gap.toFixed(3)} eV
    - Dipole: ${context.dipole?.total.toFixed(3)} Debye
    - H-Bond Type: ${context.hBondAnalysis?.type}
    - ZPE: ${context.hessian.zeroPointEnergy.toFixed(5)} Ha
    - Thermodynamics (G): ${context.thermodynamics?.gibbsFreeEnergy.toFixed(5)} Ha
  `;

  const toneInstructions = {
    'easy': "Use simple language, avoid jargon where possible. Focus on analogies.",
    'scientific': "Use formal academic language, precise terminology, and passive voice.",
    'scientific_easy': "Use correct terminology but explain concepts clearly for a general science audience.",
    'kid': "Explain like I'm 10 years old. Use emojis and very simple examples.",
    'scientist': "Assume the user is a domain expert. Be concise, technical, and focus on data interpretation."
  };

  const lengthInstructions = {
    'short': "Keep the answer very concise (2-3 sentences).",
    'medium': "Provide a moderate explanation (1-2 paragraphs).",
    'long': "Provide a detailed, comprehensive explanation."
  };

  let searchInstruction = "";
  let tools: any[] = [];
  
  if (query.compareWithPapers) {
    searchInstruction = "Use Google Search to find relevant academic papers or experimental data for this system. Compare the calculated results (e.g., bond lengths, frequencies, energies) with literature values.";
    tools = [{ googleSearch: {} }];
  }

  const prompt = `
    You are an intelligent scientific assistant analyzing quantum chemistry simulation results.
    
    Context:
    ${summaryContext}
    
    User Question: "${query.question}"
    
    Instructions:
    1. Answer the question based on the provided simulation context.
    2. Tone: ${toneInstructions[query.tone]}
    3. Length: ${lengthInstructions[query.length]}
    4. ${searchInstruction}
    
    If comparing with papers, cite sources found via search.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        tools: tools,
        temperature: 0.3,
        safetySettings: safetySettings,
      },
    });

    const text = response.text || "I couldn't generate an answer.";
    
    // Extract grounding chunks if available
    const citations: { uri: string; title: string }[] = [];
    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      response.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
          citations.push({ uri: chunk.web.uri, title: chunk.web.title });
        }
      });
    }

    return { answer: text, citations };
  } catch (error) {
    console.error("Discussion Answer Error:", error);
    return { answer: "Sorry, I encountered an error generating the answer.", citations: [] };
  }
};
