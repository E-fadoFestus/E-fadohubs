import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Genetics, Mendelian Inheritance & Sex Linkage';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic09: Question[] = [
  {
    id: 321,
    text: "In a Mendelian monohybrid cross between two HETEROZYGOUS tall pea plants (Tt × Tt, where T = tall is dominant over t = dwarf), what are the expected F₂ phenotypic and genotypic ratios?",
    options: [
      "Phenotypic 1:1; Genotypic 3:1",
      "Phenotypic 3 tall : 1 dwarf; Genotypic 1 TT : 2 Tt : 1 tt",
      "Phenotypic 2:1; Genotypic 1:1:1",
      "All tall (4:0)"
    ],
    correctAnswer: 1,
    explanation: "Tt × Tt produces TT (25%), Tt (50%), and tt (25%). Since T is completely dominant over t, 75% (3/4) are tall and 25% (1/4) are dwarf.",
    speedTactic: "Tt × Tt classic ratios: Phenotype = 3:1; Genotype = 1:2:1!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 322,
    text: "What is the purpose of a TEST CROSS (crossing an organism showing the dominant phenotype with a homozygous recessive individual, e.g., T? × tt)?",
    options: [
      "To produce new mutations",
      "To determine whether the dominant-looking individual is homozygous (TT) or heterozygous (Tt)",
      "To calculate chromosome length",
      "To convert recessive alleles into dominant ones"
    ],
    correctAnswer: 1,
    explanation: "If the parent is TT, all offspring are Tt (100% dominant phenotype); if it is Tt, roughly half (50%, 1:1) show the recessive phenotype.",
    speedTactic: "Test cross = Mystery Dominant × HOMOZYGOUS RECESSIVE (tt): any recessive baby proves parent is Tt!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 323,
    text: "In a dihybrid cross between two doubly heterozygous round-yellow pea plants (RrYy × RrYy) with independent assortment, what is the F₂ phenotypic ratio?",
    options: ["3 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1", "1 : 1 : 1 : 1"],
    correctAnswer: 2,
    explanation: "Independent assortment of two traits yields 9/16 R_Y_ (round yellow) : 3/16 R_yy (round green) : 3/16 rrY_ (wrinkled yellow) : 1/16 rryy (wrinkled green).",
    speedTactic: "Dihybrid F₂ (RrYy × RrYy) = 9 : 3 : 3 : 1 (Dihybrid test cross RrYy × rryy = 1:1:1:1)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 324,
    text: "When red-flowered snapdragon/four-o'clock plants (RR) are crossed with white-flowered plants (WW), ALL F₁ offspring have PINK flowers (RW). What type of inheritance is this, and what ratio appears in F₂ (RW × RW)?",
    options: [
      "Complete dominance; 3:1",
      "Incomplete dominance; 1 red : 2 pink : 1 white",
      "Sex-linked inheritance; 2:1",
      "Multiple allelism; 9:3:3:1"
    ],
    correctAnswer: 1,
    explanation: "In incomplete dominance, neither allele masks the other completely, giving an intermediate pink heterozygote and a 1:2:1 phenotypic ratio in F₂ matching the genotypic ratio.",
    speedTactic: "Red × White -> PINK = INCOMPLETE DOMINANCE (F₂ = 1 Red : 2 Pink : 1 White)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 325,
    text: "A man with blood group A (genotype Iᴬi) marries a woman with blood group B (genotype Iᴮi). Which blood groups are POSSIBLE among their children?",
    options: [
      "Only AB",
      "Only A and B",
      "All four blood groups: A, B, AB, and O",
      "Only O"
    ],
    correctAnswer: 2,
    explanation: "Crossing Iᴬi × Iᴮi produces equal chances (25% each) of IᴬIᴮ (AB), Iᴬi (A), Iᴮi (B), and ii (O). Note Iᴬ and Iᴮ are codominant, both dominant over i.",
    speedTactic: "Iᴬi × Iᴮi = ALL 4 blood groups (AB, A, B, O) are possible (25% each)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 326,
    text: "Why is a person with blood group AB called a 'universal recipient' and a person with blood group O (Rh⁻) called a 'universal donor' for emergency red-cell transfusions?",
    options: [
      "Group AB has both A and B antigens on RBCs and NO anti-A or anti-B plasma antibodies; Group O RBCs lack both A and B antigens",
      "Group O has both A and B antigens",
      "Group AB has anti-A and anti-B antibodies",
      "Group O lacks haemoglobin"
    ],
    correctAnswer: 0,
    explanation: "Donor red cells survive if the recipient's plasma lacks antibodies against the donor's RBC antigens: O RBCs carry neither A nor B antigens, while AB plasma carries neither anti-A nor anti-B.",
    speedTactic: "O donor = NO A/B antigens on RBCs; AB recipient = NO anti-A/anti-B antibodies in plasma!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 327,
    text: "A carrier woman for haemophilia (XᴴXʰ) marries a normal man (XᴴY). What is the probability that a SON born to them will inherit haemophilia?",
    options: ["0%", "25%", "50%", "100%"],
    correctAnswer: 2,
    explanation: "Offspring: XᴴXᴴ (normal girl), XᴴXʰ (carrier girl), XᴴY (normal boy), XʰY (haemophilic boy). Among SONS specifically, 1 out of 2 (50%) receives Xʰ from mother and Y from father.",
    speedTactic: "Read carefully! 'Probability a SON has it' = 1/2 = 50% (among all children = 1/4 = 25%)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 328,
    text: "Why are X-linked recessive disorders like red-green colour blindness and haemophilia far MORE common in males than in females?",
    options: [
      "The Y chromosome carries extra colour-blindness genes",
      "Males have only ONE X chromosome (XY), so a single recessive allele on X is expressed immediately; females (XX) need two recessive alleles",
      "Females destroy the X chromosome before birth",
      "Testosterone causes mutations"
    ],
    correctAnswer: 1,
    explanation: "Because males are hemizygous for X-linked genes (no matching allele on the tiny Y chromosome), any recessive allele on their sole X chromosome is expressed.",
    speedTactic: "Males = XY (only 1 X, no backup) -> 1 bad X allele expresses immediately!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 329,
    text: "In humans, who determines the biological sex of a child at fertilization—the mother or the father?",
    options: [
      "The mother, because eggs carry either X or Y",
      "The father, because sperm carry either an X or a Y chromosome while every normal ovum carries only X",
      "Both contribute Y chromosomes",
      "Body temperature after conception"
    ],
    correctAnswer: 1,
    explanation: "Females are homogametic (XX -> all ova carry X); males are heterogametic (XY -> 50% X-sperm, 50% Y-sperm). An X-sperm yields a girl (XX); a Y-sperm yields a boy (XY).",
    speedTactic: "Mother always gives X; Father gives X (girl) or Y (boy) -> 50:50 chance each pregnancy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 330,
    text: "If both parents are sickle-cell carriers (genotype HbᴬHbˢ × HbᴬHbˢ), what is the probability that any child they conceive will suffer from sickle-cell anaemia (HbˢHbˢ)?",
    options: ["0%", "25% (1 in 4)", "50% (1 in 2)", "75% (3 in 4)"],
    correctAnswer: 1,
    explanation: "HbᴬHbˢ × HbᴬHbˢ yields 1/4 HbᴬHbᴬ (normal), 2/4 HbᴬHbˢ (carrier trait), and 1/4 HbˢHbˢ (sickle-cell anaemia = 25%).",
    speedTactic: "AS × AS -> 25% AA (normal), 50% AS (carrier), 25% SS (sickle-cell anaemia)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 331,
    text: "Why has the sickle-cell allele (Hbˢ) remained common in malaria-endemic regions of West Africa despite HbˢHbˢ being harmful?",
    options: [
      "Carriers (HbᴬHbˢ heterozygotes) have strong natural resistance against severe Plasmodium falciparum malaria (heterozygote advantage)",
      "Mosquitoes prefer biting HbᴬHbᴬ people only",
      "Hbˢ cures measles",
      "Sunlight creates Hbˢ in skin"
    ],
    correctAnswer: 0,
    explanation: "In regions with severe malaria, HbᴬHbᴬ individuals face higher malaria mortality and HbˢHbˢ individuals suffer sickle crisis, giving heterozygous HbᴬHbˢ carriers the highest survival advantage.",
    speedTactic: "AS carriers survive severe malaria best = HETEROZYGOTE ADVANTAGE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 332,
    text: "Which nitrogenous base is found in RNA instead of Thymine (T) in DNA, and what sugar forms the DNA backbone?",
    options: [
      "Uracil (U) in RNA; Deoxyribose sugar in DNA",
      "Cytosine in RNA; Ribose in DNA",
      "Adenine in RNA; Glucose in DNA",
      "Guanine in RNA; Sucrose in DNA"
    ],
    correctAnswer: 0,
    explanation: "DNA is double-stranded with deoxyribose sugar and bases A, T, C, G; RNA is usually single-stranded with ribose sugar and bases A, U (Uracil), C, G.",
    speedTactic: "DNA = Double + Deoxyribose + A-T, G-C; RNA = Single + Ribose + A-U, G-C!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 333,
    text: "In a double-stranded DNA molecule, if 28% of the bases are ADENINE (A), what percentage of the bases are GUANINE (G)?",
    options: ["28%", "22%", "44%", "56%"],
    correctAnswer: 1,
    explanation: "By Chargaff's complementary base-pairing rule (A = T, G = C): T = 28%, so A + T = 56%. Remaining G + C = 100% − 56% = 44%, so G = 44% ÷ 2 = 22%.",
    speedTactic: "A=28% -> T=28% (sum=56%) -> remaining 44% split evenly: G=22%, C=22%! (Shortcut: A + G = 50%!)",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 334,
    text: "If a DNA template strand has the base sequence 3'–T A C G G A–5', what is the complementary mRNA codon sequence transcribed from it?",
    options: [
      "5'–A T G C C T–3'",
      "5'–A U G C C U–3'",
      "5'–U A C G G A–3'",
      "5'–G C A T T C–3'"
    ],
    correctAnswer: 1,
    explanation: "During transcription, RNA polymerase pairs T->A, A->U (since RNA has uracil, not thymine), C->G, and G->C, giving AUG CCU.",
    speedTactic: "DNA -> mRNA pairing: T->A, A->U (watch out: NO T in RNA!), C->G, G->C!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 335,
    text: "How many chromosomes are present in a normal human SOMATIC (body) cell vs a human GAMETE (sperm or ovum)?",
    options: [
      "Somatic = 23; Gamete = 46",
      "Somatic = 46 (23 pairs, diploid 2n); Gamete = 23 (haploid n)",
      "Somatic = 48; Gamete = 24",
      "Both have 46"
    ],
    correctAnswer: 1,
    explanation: "Humans have 2n = 46 chromosomes (22 pairs of autosomes + 1 pair of sex chromosomes); meiosis halves this to n = 23 in gametes.",
    speedTactic: "Human diploid (2n) = 46; haploid gamete (n) = 23!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 336,
    text: "Down's syndrome (trisomy 21, 47 chromosomes) in humans is caused by what genetic event during gamete formation?",
    options: [
      "Point substitution in haemoglobin",
      "Non-disjunction (failure of chromosome pair 21 to separate during meiosis), producing a gamete with an extra chromosome",
      "Loss of the Y chromosome",
      "Bacterial infection during pregnancy"
    ],
    correctAnswer: 1,
    explanation: "When homologous pair 21 fails to disjoin in meiosis, one gamete carries 24 chromosomes; after fertilization with a normal 23-chromosome gamete, the zygote has 47 (trisomy 21).",
    speedTactic: "Trisomy 21 (Down's syndrome = 47 chromosomes) = NON-DISJUNCTION in meiosis!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 337,
    text: "During which phase of the cell cycle does DNA REPLICATION occur prior to mitosis or meiosis?",
    options: ["Prophase", "Interphase (specifically S-phase)", "Metaphase", "Telophase"],
    correctAnswer: 1,
    explanation: "Before mitosis/meiosis begins, the cell duplicates all chromosomes during the Synthesis (S) sub-stage of interphase so each chromosome has two sister chromatids.",
    speedTactic: "DNA doubles during INTERPHASE (S-phase) BEFORE division starts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 338,
    text: "What is the structural and functional difference between a GENE and an ALLELE?",
    options: [
      "A gene is a lipid; an allele is a protein",
      "A gene is a specific DNA segment/locus coding for a trait (e.g., flower colour); alleles are alternative contrasting forms of that same gene (e.g., purple vs white)",
      "Alleles are only found in bacteria",
      "Genes occur only on the Y chromosome"
    ],
    correctAnswer: 1,
    explanation: "Each chromosome locus houses a gene; homologous chromosomes may carry identical alleles (homozygous) or different variants (heterozygous) of that gene.",
    speedTactic: "Gene = trait recipe (e.g., height); Alleles = different versions of it (Tall T vs dwarf t)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 339,
    text: "How is a Rhesus-negative (Rh⁻) mother carrying a second Rhesus-positive (Rh⁺) baby protected from haemolytic disease of the newborn (erythroblastosis foetalis)?",
    options: [
      "By giving her antibiotics",
      "By injecting anti-D (RhoGAM) antibodies shortly after her first Rh⁺ delivery to destroy leaked foetal Rh⁺ cells before her immune system makes memory antibodies",
      "By transfusing blood group AB to the baby before conception",
      "By avoiding vitamin K"
    ],
    correctAnswer: 1,
    explanation: "Anti-RhD immunoglobulin clears any Rh⁺ foetal RBCs that crossed at birth before maternal sensitization occurs, preventing anti-Rh IgG from attacking future Rh⁺ foetuses.",
    speedTactic: "Rh⁻ mother + Rh⁺ baby -> Anti-D injection right after 1st birth blocks sensitization!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 340,
    text: "In an autosomal recessive trait like albinism (aa), two normally pigmented parents produce an albino child. What MUST the genotypes of both parents be?",
    options: [
      "AA and AA",
      "AA and Aa",
      "Both heterozygous carriers (Aa × Aa)",
      "Both homozygous recessive (aa × aa)"
    ],
    correctAnswer: 2,
    explanation: "To look normal (have at least one A) yet each pass an 'a' allele to yield an 'aa' albino child, both parents must be Aa carriers (25% chance per child).",
    speedTactic: "Normal parents + recessive child (aa) = BOTH parents MUST be heterozygous carriers (Aa × Aa)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 341,
    text: "Which type of mutation causes sickle-cell anaemia in humans?",
    options: [
      "Addition of an entire extra chromosome",
      "A single-base point mutation (substitution) in the β-globin gene changing glutamic acid to valine",
      "Deletion of the X chromosome",
      "Loss of all mitochondria"
    ],
    correctAnswer: 1,
    explanation: "A single nucleotide substitution (GAG -> GTG) puts hydrophobic valine in place of hydrophilic glutamic acid at position 6 of the β-globin chain, causing haemoglobin to polymerize under low O₂.",
    speedTactic: "Sickle-cell = single-base POINT MUTATION (Glutamic acid -> Valine)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 342,
    text: "Which molecule carries specific amino acids from the cytoplasm to the ribosome and matches its anticodon to the mRNA codon during translation?",
    options: ["DNA helicase", "Transfer RNA (tRNA)", "Messenger RNA (mRNA)", "Ribosomal DNA"],
    correctAnswer: 1,
    explanation: "Cloverleaf tRNA molecules bear a 3-base anticodon at one end and the corresponding amino acid at the 3' acceptor stem, reading mRNA codons inside the ribosome.",
    speedTactic: "mRNA = blueprint message; tRNA = amino-acid delivery taxi with anticodon; Ribosome = assembly workbench!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 343,
    text: "In Mendel's experiments with garden peas (Pisum sativum), why was the pea plant an ideal organism for discovering inheritance laws?",
    options: [
      "It took 10 years to flower once",
      "It shows clear contrasting traits, is naturally self-pollinating yet easy to cross-pollinate artificially, grows fast, and produces abundant offspring",
      "It reproduces only asexually by tubers",
      "It has only 1 chromosome"
    ],
    correctAnswer: 1,
    explanation: "Pea plants have discrete either/or traits (tall/dwarf, round/wrinkled), short generation time, and sealed flowers preventing stray wind/insect cross-pollination.",
    speedTactic: "Mendel's peas: fast generation + many seeds + easy to self/cross + clear contrasting pairs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 344,
    text: "What is the probability of obtaining a wrinkled green pea (rryy) from crossing RrYy × rrYy?",
    options: ["1/16", "1/8 (12.5%)", "1/4 (25%)", "3/8"],
    correctAnswer: 1,
    explanation: "Multiply independent single-locus probabilities: Rr × rr gives P(rr) = 1/2; Yy × Yy gives P(yy) = 1/4. Combined P(rryy) = 1/2 × 1/4 = 1/8.",
    speedTactic: "Multiply each gene separately! Rr×rr -> 1/2 rr; Yy×Yy -> 1/4 yy -> 1/2 × 1/4 = 1/8!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 345,
    text: "Which statement accurately defines GENETIC ENGINEERING (recombinant DNA technology)?",
    options: [
      "Crossing two varieties of maize by hand pollination",
      "Transferring a specific gene from one organism into the DNA of another (e.g., human insulin gene inserted into E. coli plasmid) using restriction enzymes and DNA ligase",
      "Treating seeds with X-rays randomly",
      "Propagating cassava from stem cuttings"
    ],
    correctAnswer: 1,
    explanation: "Restriction endonucleases cut DNA at specific sites, DNA ligase splices the target gene into a plasmid vector, and transformed bacteria express human insulin or other useful proteins.",
    speedTactic: "Genetic engineering: Restriction enzyme (scissors) + Plasmid (vector) + Ligase (glue) -> human insulin in bacteria!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 346,
    text: "If a father has blood group AB (IᴬIᴮ) and the mother has blood group O (ii), could they naturally have a child with blood group O or AB?",
    options: [
      "Yes, both O and AB are possible",
      "No — all their children must be either group A (Iᴬi) or group B (Iᴮi)",
      "Only group O is possible",
      "Only group AB is possible"
    ],
    correctAnswer: 1,
    explanation: "Father passes Iᴬ or Iᴮ; mother only passes i. Therefore children can ONLY be Iᴬi (A) or Iᴮi (B) — neither O nor AB is possible.",
    speedTactic: "AB (IᴬIᴮ) × O (ii) -> 50% A (Iᴬi) + 50% B (Iᴮi); NEVER O or AB!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 347,
    text: "In DNA replication, why is the process described as SEMI-CONSERVATIVE?",
    options: [
      "Only half the genome is copied each division",
      "Each daughter DNA double helix consists of ONE original parent strand paired with ONE newly synthesized complementary strand",
      "Both original strands are destroyed after copying",
      "Replication happens only in RNA"
    ],
    correctAnswer: 1,
    explanation: "Meselson and Stahl proved each parent strand acts as a template for a new complementary strand, conserving one old strand in every daughter duplex.",
    speedTactic: "Semi-conservative = each new DNA keeps 1 OLD strand + 1 NEW strand!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 348,
    text: "Which pair of agents are well-known MUTAGENS capable of increasing mutation rates in DNA?",
    options: [
      "Distilled water and glucose",
      "Ionizing radiation (X-rays, UV light, gamma rays) and certain chemicals (mustard gas, nitrous acid, benzene)",
      "Sodium chloride and starch",
      "Visible green light and oxygen"
    ],
    correctAnswer: 1,
    explanation: "High-energy radiation and DNA-reactive chemicals induce base damage, strand breaks, or frameshifts, raising mutation rates above the spontaneous background.",
    speedTactic: "Mutagens = X-rays/UV/gamma + chemical carcinogens (mustard gas, colchicine for polyploidy)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 349,
    text: "In a plant cell, how does colchicine induce POLYPLOIDY (e.g., tetraploid 4n crop varieties with larger fruits)?",
    options: [
      "It speeds up cytokinesis",
      "It inhibits spindle-fibre formation during mitosis/meiosis so duplicated chromosomes fail to separate, doubling chromosome sets",
      "It removes all chloroplasts",
      "It dissolves the cell wall"
    ],
    correctAnswer: 1,
    explanation: "Colchicine prevents microtubule polymerization; chromosomes replicate normally in S-phase and split chromatids, but without a spindle the cell retains double the chromosome number.",
    speedTactic: "Colchicine blocks SPINDLE fibres -> doubles chromosomes -> POLYPLOIDY (bigger fruits/yield)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 350,
    text: "In a pedigree chart, how can you recognize a SEX-LINKED RECESSIVE trait (like haemophilia) passed from an affected grandfather to a grandson?",
    options: [
      "Affected father always passes it directly to his sons",
      "Skips a generation via a carrier daughter (affected father -> unaffected carrier daughter -> 50% of her sons affected), never passed father-to-son",
      "Only females are ever affected",
      "Appears in every female offspring"
    ],
    correctAnswer: 1,
    explanation: "A father gives his Y chromosome (not X) to his sons, so father-to-son transmission NEVER occurs for X-linked genes; he passes his affected X to all his daughters (carriers).",
    speedTactic: "X-linked rule: Affected Dad NEVER passes X-trait to his SON; passes it to ALL daughters (carriers) -> grandsons!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 351,
    text: "What is the term for genes located close together on the SAME chromosome that tend to be inherited together rather than assorting independently?",
    options: ["Multiple alleles", "Linked genes (genetic linkage)", "Polygenic traits", "Test cross"],
    correctAnswer: 1,
    explanation: "Because they sit on the same chromosome, linked genes violate Mendel's Law of Independent Assortment unless separated by crossing over.",
    speedTactic: "Genes on same chromosome inherited together = LINKED GENES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 352,
    text: "How many codons make up the genetic code, and how many nucleotides constitute ONE codon on mRNA specifying a single amino acid?",
    options: [
      "20 codons; 2 nucleotides per codon",
      "64 triplet codons (4³); 3 nucleotides per codon",
      "16 codons; 4 nucleotides per codon",
      "4 codons; 1 nucleotide per codon"
    ],
    correctAnswer: 1,
    explanation: "With 4 RNA bases (A, U, C, G), a triplet code gives 4³ = 64 codons—61 coding for the 20 amino acids (including AUG start) plus 3 stop codons (UAA, UAG, UGA).",
    speedTactic: "1 Codon = 3 bases (triplet) -> 4³ = 64 codons (AUG = Start/Met; UAA/UAG/UGA = Stop)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 353,
    text: "Why is DNA FINGERPRINTING (STR profiling) reliable in forensic crime investigation and paternity disputes?",
    options: [
      "Every human has identical non-coding DNA",
      "Except for identical twins, every individual has unique tandem-repeat DNA patterns inherited 50% from mother and 50% from father",
      "Fingerprints on skin are copied directly onto chromosomes",
      "Only blood type O has DNA"
    ],
    correctAnswer: 1,
    explanation: "Short tandem repeats (STRs) in non-coding DNA vary hugely in length between people; a child's DNA bands must match either the mother's or biological father's bands.",
    speedTactic: "DNA paternity check: every child's band not from Mum MUST match Dad!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 354,
    text: "Which genetic cross between a heterozygous round-seeded pea (Rr) and a wrinkled-seeded pea (rr) produces 50% round and 50% wrinkled seeds?",
    options: ["RR × rr", "Rr × Rr", "Rr × rr", "RR × Rr"],
    correctAnswer: 2,
    explanation: "Rr × rr yields 1 Rr (50% round) : 1 rr (50% wrinkled). RR × rr gives 100% round; Rr × Rr gives 75% round : 25% wrinkled.",
    speedTactic: "1:1 (50%:50%) offspring ALWAYS comes from Heterozygous × Recessive (Rr × rr)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 355,
    text: "In cattle coat colour, red (RR) crossed with white (WW) produces roan (RW, mixed red and white hairs side by side). This is an example of:",
    options: ["Incomplete dominance", "Codominance", "Sex linkage", "Epistasis"],
    correctAnswer: 1,
    explanation: "Unlike incomplete dominance (blended pink), in codominance BOTH alleles are expressed side by side distinctly (red hairs AND white hairs in roan cattle, or A and B antigens in AB blood).",
    speedTactic: "Blended intermediate (pink) = Incomplete dominance; BOTH expressed clearly together (roan, AB blood) = CODOMINANCE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 356,
    text: "Which organelle outside the nucleus also contains small amounts of DNA inherited almost exclusively from the mother via the ovum cytoplasm?",
    options: ["Golgi apparatus", "Mitochondrion (mtDNA)", "Lysosome", "Vacuole"],
    correctAnswer: 1,
    explanation: "Because sperm contribute virtually no cytoplasm at fertilization, mitochondrial DNA (mtDNA) is inherited strictly along the maternal line.",
    speedTactic: "Maternal-only DNA = MITOCHONDRIAL DNA (from egg cytoplasm)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 357,
    text: "If a colour-blind woman (XᶜXᶜ) marries a man with normal colour vision (Xᶜ⁺Y), what will be true of ALL their sons and ALL their daughters?",
    options: [
      "All sons normal; all daughters colour-blind",
      "All sons colour-blind (XᶜY); all daughters normal vision carriers (Xᶜ⁺Xᶜ)",
      "Half of sons normal; half of daughters colour-blind",
      "All children completely normal"
    ],
    correctAnswer: 1,
    explanation: "Mother passes Xᶜ to every child. Father passes Y to sons (making every son XᶜY colour-blind) and Xᶜ⁺ to daughters (making every daughter Xᶜ⁺Xᶜ carrier).",
    speedTactic: "Criss-cross inheritance: Colour-blind Mum passes Xᶜ to ALL sons -> 100% sons colour-blind!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 358,
    text: "What happens if an allele exhibits EPISTASIS (e.g., coat colour in Labrador dogs or onion bulb colour)?",
    options: [
      "One gene at a separate locus masks or modifies the phenotypic expression of another gene at a different locus",
      "Both alleles blend evenly",
      "Genes jump between bacteria",
      "Only one chromosome is present"
    ],
    correctAnswer: 0,
    explanation: "Epistasis is an inter-genic interaction where homozygous recessive or dominant alleles at one gene switch off or alter expression of another gene.",
    speedTactic: "One gene switches off/masks a DIFFERENT gene = EPISTASIS!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 359,
    text: "Which statement correctly distinguishes SOMATIC mutations from GERMLINE (gametic) mutations?",
    options: [
      "Somatic mutations are passed to all offspring",
      "Germline mutations occur in sperm/ova or their stem cells and can be inherited by offspring; somatic mutations affect only the individual's body tissues",
      "Only somatic mutations alter DNA bases",
      "Germline mutations never change phenotypes"
    ],
    correctAnswer: 1,
    explanation: "Only mutations present in gametes (or zygote) enter the next generation; somatic mutations (like UV-induced skin cancer) die with the individual.",
    speedTactic: "Body cell (somatic) = NOT inherited; Sex cell (germline) = INHERITED!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 360,
    text: "Why is marriage/genetic counselling strongly recommended before two individuals with sickle-cell trait (AS) decide to have children?",
    options: [
      "Because all their children will automatically be normal",
      "Because each pregnancy carries a 25% risk of producing an SS child with painful, life-shortening sickle-cell anaemia",
      "Because AS parents cannot conceive",
      "Because sickle-cell is spread by coughing"
    ],
    correctAnswer: 1,
    explanation: "Knowing genotypes (AA, AS, SS) via haemoglobin electrophoresis lets couples assess the 1-in-4 risk of SS offspring when both are AS carriers.",
    speedTactic: "AS + AS = 25% SS risk each birth -> Genotype screening saves lives!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
