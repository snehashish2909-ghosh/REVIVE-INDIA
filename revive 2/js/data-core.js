window.ReviveData = (function () {
  const RULE_PROFILES = {
    general: {
      id: "general",
      name: "General (Google Maps) / Standard Municipal Rules",
      shortName: "Standard Municipal",
      bins: {
        Compost: ["Food scraps & peels", "Tea leaves & coffee grounds", "Garden trimmings", "Uncoated soiled paper"],
        Recycle: ["Clean PET & HDPE bottles", "Dry cardboard & paper", "Aluminum cans & clean foil", "Clean glass jars & bottles"],
        Landfill: ["Multi-layer chip packets", "Plastic-lined coffee cups", "Broken ceramics", "Sanitary & composite waste"],
        "Special Drop-off": ["Batteries & electronics", "LED bulbs & tube lights", "Paint & aerosol cans", "Expired medicines"]
      }
    },
    apartment: {
      id: "apartment",
      name: "Apartment / Campus",
      shortName: "Apartment / Campus",
      bins: {
        Compost: ["Kitchen wet waste", "Cooked food leftovers", "Garden leaves", "Coconut shells (crushed)"],
        Recycle: ["Rinsed plastic bottles & tubs", "Dry newspapers & cartons", "Clean metal cans", "Glass bottles (separate crate)"],
        Landfill: ["Dust, sweepings & tissues", "Chip bags & biscuit wrappers", "Broken crockery"],
        "Special Drop-off": ["E-waste box at RWA gate", "Used cooking oil", "Old clothes & shoes"]
      }
    },
    office: {
      id: "office",
      name: "Office / Cafe",
      shortName: "Office / Cafe",
      bins: {
        Compost: ["Coffee grounds & tea bags", "Fruit peels & lunch scraps", "Uncoated paper napkins"],
        Recycle: ["Clean PET cups & bottles", "Office white paper & folders", "Aluminum beverage cans"],
        Landfill: ["PE-lined paper coffee cups", "Stir sticks & sauce sachets", "Thermal billing receipts"],
        "Special Drop-off": ["Printer toner & cartridges", "Dead keyboards & cables", "Batteries"]
      }
    },
    strict: {
      id: "strict",
      name: "Strict Municipal",
      shortName: "Strict Municipal",
      bins: {
        Compost: ["Pure kitchen & garden wet waste only (no paper)"],
        Recycle: ["Rigid #1 PET & #2 HDPE only", "Clean corrugated cardboard", "Aluminum & steel cans"],
        Landfill: ["Greasy cardboard", "Soiled tissues", "Ceramics & wrappers"],
        "Special Drop-off": ["ALL Glass bottles/jars (no curbside glass)", "Soft plastic carry bags & films", "E-Waste & batteries"]
      }
    },
    zerowaste: {
      id: "zerowaste",
      name: "Zero-Waste Campus",
      shortName: "Zero-Waste Campus",
      bins: {
        Compost: ["All food scraps", "Paper napkins & uncoated plates", "Wooden stirrers & leaf bowls"],
        Recycle: ["Clean bottles, cans, Tetra Paks", "Clean office paper & cardboard"],
        Landfill: ["Only non-recoverable composite plastics"],
        "Special Drop-off": ["Soft plastics (store drop-off)", "E-waste & lab electronics", "Glass jars for reuse"]
      }
    },
    wetdry: {
      id: "wetdry",
      name: "Wet/Dry Segregation",
      shortName: "Wet/Dry Segregation",
      bins: {
        Compost: ["Green Bin (Wet): All organic kitchen & garden waste"],
        Recycle: ["Blue Bin (Dry): Clean & dry plastics, paper, metal, glass"],
        Landfill: ["Red/Gray Reject: Sanitary, soiled non-recyclable items"],
        "Special Drop-off": ["Domestic Hazardous & E-Waste collection"]
      }
    },
    custom: {
      id: "custom",
      name: "Custom City / Custom Rules",
      shortName: "Custom Rules",
      bins: {
        Compost: ["Organic food & garden waste"],
        Recycle: ["Clean recyclables allowed by your custom note"],
        Landfill: ["Contaminated or rejected items"],
        "Special Drop-off": ["Items flagged for drop-off in your custom rule text"]
      }
    }
  };

  const SAMPLE_ITEMS = [
    {
      key: "pizza_box",
      title: "Greasy Pizza Box",
      keywords: ["pizza", "greasy", "cardboard box", "dominos"],
      dexId: "greasy_pizza_box"
    },
    {
      key: "plastic_bottle",
      title: "Plastic Water Bottle",
      keywords: ["bottle", "pet", "bisleri", "water bottle", "plastic bottle"],
      dexId: "pet_bottle"
    },
    {
      key: "coffee_cup",
      title: "Paper Coffee Cup",
      keywords: ["coffee cup", "paper cup", "chai cup", "disposable cup"],
      dexId: "paper_cup"
    },
    {
      key: "aluminum_foil",
      title: "Aluminum Foil",
      keywords: ["foil", "aluminum foil", "silver foil", "roti wrap"],
      dexId: "foil_wrap"
    }
  ];

  // 50-Category Waste Dex
  const WASTE_DEX_50 = [
    { id: "pet_bottle", name: "PET Water Bottle", icon: "🧴", bin: "Recycle", co2: 0.18, upcycleKey: "plastic_bottle" },
    { id: "carry_bag", name: "Plastic Carry Bag", icon: "🛍️", bin: "Special Drop-off", co2: 0.12, upcycleKey: "plastic_bottle" },
    { id: "aluminum_can", name: "Aluminum Can", icon: "🥫", bin: "Recycle", co2: 0.25, upcycleKey: "tin_can" },
    { id: "glass_jar", name: "Glass Jam Jar", icon: "🫙", bin: "Recycle", co2: 0.22, upcycleKey: "glass_jar" },
    { id: "greasy_pizza_box", name: "Greasy Pizza Box", icon: "🍕", bin: "Compost", co2: 0.15, upcycleKey: "cardboard_box" },
    { id: "paper_cup", name: "Paper Coffee Cup", icon: "☕", bin: "Landfill", co2: 0.08, upcycleKey: "paper_cup" },
    { id: "tetra_pak", name: "Tetra Pak Carton", icon: "🧃", bin: "Recycle", co2: 0.16, upcycleKey: "cardboard_box" },
    { id: "chip_packet", name: "Chip Packet (MLP)", icon: "🍟", bin: "Landfill", co2: 0.09, upcycleKey: "plastic_bottle" },
    { id: "old_battery", name: "Old AA/Li Battery", icon: "🔋", bin: "Special Drop-off", co2: 0.45, upcycleKey: "broken_electronics" },
    { id: "ewaste_cable", name: "USB / Power Cable", icon: "🔌", bin: "Special Drop-off", co2: 0.30, upcycleKey: "broken_electronics" },
    { id: "cardboard_box", name: "Cardboard Delivery Box", icon: "📦", bin: "Recycle", co2: 0.28, upcycleKey: "cardboard_box" },
    { id: "newspaper", name: "Old Newspaper", icon: "📰", bin: "Recycle", co2: 0.20, upcycleKey: "cardboard_box" },
    { id: "milk_pouch", name: "Rinsed Milk Pouch", icon: "🥛", bin: "Recycle", co2: 0.11, upcycleKey: "plastic_bottle" },
    { id: "tin_can", name: "Metal Tin Can", icon: "🥫", bin: "Recycle", co2: 0.24, upcycleKey: "tin_can" },
    { id: "food_scraps", name: "Vegetable Peels", icon: "🥕", bin: "Compost", co2: 0.19, upcycleKey: "cardboard_box" },
    { id: "garden_leaves", name: "Dry Garden Leaves", icon: "🍂", bin: "Compost", co2: 0.14, upcycleKey: "cardboard_box" },
    { id: "eggshells", name: "Crushed Eggshells", icon: "🥚", bin: "Compost", co2: 0.10, upcycleKey: "glass_jar" },
    { id: "tea_bags", name: "Used Tea Leaves/Bags", icon: "🫖", bin: "Compost", co2: 0.11, upcycleKey: "paper_cup" },
    { id: "broken_ceramic", name: "Broken Ceramic Mug", icon: "🍵", bin: "Landfill", co2: 0.07, upcycleKey: "glass_jar" },
    { id: "styrofoam", name: "Thermocol / Styrofoam", icon: "🧊", bin: "Landfill", co2: 0.06, upcycleKey: "cardboard_box" },
    { id: "bubble_wrap", name: "Bubble Wrap Film", icon: "🫧", bin: "Special Drop-off", co2: 0.12, upcycleKey: "cardboard_box" },
    { id: "medicine_blister", name: "Medicine Blister Pack", icon: "💊", bin: "Special Drop-off", co2: 0.15, upcycleKey: "broken_electronics" },
    { id: "old_keyboard", name: "Old Computer Keyboard", icon: "⌨️", bin: "Special Drop-off", co2: 0.55, upcycleKey: "old_keyboard" },
    { id: "phone_charger", name: "Broken Phone Charger", icon: "⚡", bin: "Special Drop-off", co2: 0.35, upcycleKey: "broken_electronics" },
    { id: "led_bulb", name: "Fused LED / CFL Bulb", icon: "💡", bin: "Special Drop-off", co2: 0.32, upcycleKey: "glass_jar" },
    { id: "paint_can", name: "Leftover Paint Can", icon: "🎨", bin: "Special Drop-off", co2: 0.40, upcycleKey: "tin_can" },
    { id: "shampoo_bottle", name: "HDPE Shampoo Bottle", icon: "🧴", bin: "Recycle", co2: 0.21, upcycleKey: "plastic_bottle" },
    { id: "detergent_jug", name: "HDPE Detergent Jug", icon: "🧼", bin: "Recycle", co2: 0.24, upcycleKey: "plastic_bottle" },
    { id: "steel_utensil", name: "Bent Steel Utensil", icon: "🥄", bin: "Recycle", co2: 0.27, upcycleKey: "tin_can" },
    { id: "copper_wire", name: "Scrap Copper Wire", icon: "🧵", bin: "Special Drop-off", co2: 0.38, upcycleKey: "broken_electronics" },
    { id: "cotton_cloth", name: "Old Cotton T-Shirt", icon: "👕", bin: "Special Drop-off", co2: 0.42, upcycleKey: "old_clothes" },
    { id: "denim_jeans", name: "Worn-out Denim Jeans", icon: "👖", bin: "Special Drop-off", co2: 0.50, upcycleKey: "old_clothes" },
    { id: "leather_shoe", name: "Damaged Footwear", icon: "👟", bin: "Landfill", co2: 0.10, upcycleKey: "old_clothes" },
    { id: "wooden_crate", name: "Broken Fruit Crate", icon: "🪵", bin: "Compost", co2: 0.22, upcycleKey: "cardboard_box" },
    { id: "coconut_shell", name: "Dry Coconut Shell", icon: "🥥", bin: "Compost", co2: 0.17, upcycleKey: "tin_can" },
    { id: "thermal_receipt", name: "ATM / POS Receipt", icon: "🧾", bin: "Landfill", co2: 0.06, upcycleKey: "cardboard_box" },
    { id: "paper_napkin", name: "Soiled Paper Napkin", icon: "🧻", bin: "Compost", co2: 0.08, upcycleKey: "paper_cup" },
    { id: "foil_wrap", name: "Clean Aluminum Foil", icon: "✨", bin: "Recycle", co2: 0.19, upcycleKey: "tin_can" },
    { id: "pizza_crust", name: "Leftover Food Crust", icon: "🍞", bin: "Compost", co2: 0.14, upcycleKey: "cardboard_box" },
    { id: "coffee_grounds", name: "Wet Coffee Grounds", icon: "☕", bin: "Compost", co2: 0.15, upcycleKey: "paper_cup" },
    { id: "glass_bottle", name: "Glass Sauce Bottle", icon: "🍾", bin: "Recycle", co2: 0.26, upcycleKey: "glass_jar" },
    { id: "aerosol_can", name: "Empty Deodorant Can", icon: "🧴", bin: "Special Drop-off", co2: 0.28, upcycleKey: "tin_can" },
    { id: "printer_cartridge", name: "Ink / Toner Cartridge", icon: "🖨️", bin: "Special Drop-off", co2: 0.44, upcycleKey: "broken_electronics" },
    { id: "rubber_tube", name: "Old Cycle Tube / Rubber", icon: "🚲", bin: "Special Drop-off", co2: 0.30, upcycleKey: "old_clothes" },
    { id: "pvc_pipe", name: "Scrap PVC Pipe Piece", icon: "🔧", bin: "Special Drop-off", co2: 0.21, upcycleKey: "plastic_bottle" },
    { id: "takeout_tub", name: "Rinsed Takeout Tub", icon: "🥡", bin: "Recycle", co2: 0.16, upcycleKey: "plastic_bottle" },
    { id: "yogurt_cup", name: "Rinsed Dahi / Yogurt Cup", icon: "🍨", bin: "Recycle", co2: 0.13, upcycleKey: "paper_cup" },
    { id: "biscuit_wrapper", name: "Biscuit Foil Wrapper", icon: "🍪", bin: "Landfill", co2: 0.08, upcycleKey: "plastic_bottle" },
    { id: "foil_container", name: "Clean Foil Food Tray", icon: "🍱", bin: "Recycle", co2: 0.20, upcycleKey: "tin_can" },
    { id: "cooking_oil", name: "Used Cooking Oil Jar", icon: "🛢️", bin: "Special Drop-off", co2: 0.48, upcycleKey: "glass_jar" }
  ];

  // 5 Tricky Items Challenge
  const TRICKY_QUIZ = [
    {
      item: "Thermal Receipt Paper (ATM / Grocery Bill)",
      emoji: "🧾",
      correctBin: "Landfill",
      prep: "Keep out of paper recycling; toss directly in Reject/Landfill.",
      whyWrong: "Receipts are coated with BPA/BPS thermal chemicals, which contaminate recycled paper pulp and cannot be safely composted."
    },
    {
      item: "Foil-Lined Potato Chip Bag (MLP)",
      emoji: "🍟",
      correctBin: "Landfill",
      prep: "Shake out crumbs and dispose in Landfill (or clean & send to MLP drop-off).",
      whyWrong: "It looks metallic like foil, but it is actually multi-layered plastic fused with aluminum—curbside machines cannot separate the layers."
    },
    {
      item: "Soiled Paper Napkin (With Food Oil)",
      emoji: "🧻",
      correctBin: "Compost",
      prep: "Tear into smaller strips if composting at home; toss in Wet/Compost bin.",
      whyWrong: "Many people put napkins in Paper Recycling, but food grease ruins clean paper pulp; uncoated napkins break down naturally in Compost!"
    },
    {
      item: "Broken Ceramic Coffee Mug",
      emoji: "☕",
      correctBin: "Landfill",
      prep: "Wrap sharp shards safely in old newspaper and mark 'Sharp' before binning.",
      whyWrong: "Ceramic melts at a completely different temperature than glass bottles—mixing it into glass recycling ruins entire batches of recycled glass."
    },
    {
      item: "Rinsed Plastic Takeout Tub (#5 PP)",
      emoji: "🥡",
      correctBin: "Recycle",
      prep: "Wash out oil/curry residue with a quick soapy rinse and dry before tossing.",
      whyWrong: "People often throw takeout tubs in Landfill assuming they're dirty, or recycle them greasy—rinsing turns them into high-value #5 PP recyclate."
    }
  ];

  // Upcycle Studio Catalog (covers all waste categories!)
  const UPCYCLE_CATALOG = [
    {
      categoryKey: "plastic_bottle",
      categoryLabel: "Plastic Bottles & Jugs",
      projects: [
        {
          id: "pet_planter",
          title: "Self-Watering Herb Planter",
          difficulty: "Easy",
          time: "20 mins",
          materials: ["1 Empty 1L/2L PET Plastic Bottle", "Cotton string / old shoelace (wick)", "Potting soil & herb seeds/cutting", "Scissors or craft cutter"],
          safety: "Wrap masking tape along your cut line before slicing plastic, and wear thin work gloves to protect fingers from sharp edges.",
          steps: [
            { title: "Mark & Cut Bottle in Half", diagram: "cut", a: "PET Bottle", b: "2 Halves", text: "Wash the bottle, remove the label, and carefully cut it horizontally about 12 cm from the bottom.", voice: "Step 1. Wash your plastic bottle clean and cut it across the middle into a top funnel half and a bottom water reservoir." },
            { title: "Thread Cotton Wick Through Cap", diagram: "sort", a: "Bottle Cap", b: "Cotton Wick", text: "Poke a small hole in the plastic cap and pull a 15 cm cotton shoelace or cloth strip halfway through.", voice: "Step 2. Make a small hole in the cap and thread a cotton string halfway through so it can pull water up to the roots." },
            { title: "Invert Top & Add Reservoir Water", diagram: "glue", a: "Bottom Cup", b: "Inverted Top", text: "Fill the bottom half 60% with water, then place the top half upside-down inside it so the wick dips into the water.", voice: "Step 3. Fill the bottom cup with water and flip the top funnel upside down inside it, making sure the string touches the water." },
            { title: "Fill Soil & Plant Herbs", diagram: "finish", a: "Soil + Seeds", b: "Self-Watering Pot", text: "Add soil and basil or mint cuttings into the upper funnel. Top up reservoir water once a week!", voice: "Step 4. Fill the top section with soil and plant your herb! You now have a self-watering planter made from waste." }
          ]
        },
        {
          id: "pet_pen_stand",
          title: "Zipper / Braided Desk Pen Stand",
          difficulty: "Easy",
          time: "15 mins",
          materials: ["2 Plastic bottles", "Old newspaper strips or jute twine", "White school glue", "Scissors & warm iron (optional edge smooth)"],
          safety: "Use blunt-tip scissors where possible and never touch a hot surface directly when smoothing cut rims.",
          steps: [
            { title: "Trim Bottle Base to 11 cm", diagram: "cut", a: "Bottle Base", b: "11 cm Cup", text: "Cut the lower 11 cm of a rigid PET or shampoo bottle evenly all the way around.", voice: "Step 1. Measure eleven centimeters from the base and trim the bottle cleanly around the circle." },
            { title: "Smooth Sharp Rim", diagram: "sort", a: "Cut Rim", b: "Taped/Rounded Edge", text: "Cover the cut rim with colorful electrical tape or paper tape so hands stay safe.", voice: "Step 2. Wrap paper tape or colored tape smoothly around the top rim so there are no sharp plastic edges." },
            { title: "Wrap Waste Jute or Paper Strips", diagram: "glue", a: "Glue Layer", b: "Twine Wrap", text: "Apply glue in 2 cm bands and tightly spiral old parcel twine or rolled newspaper strips upward.", voice: "Step 3. Brush glue in small bands and wrap recycled twine or paper strips tightly around the cup." },
            { title: "Organize Pens & Brushes", diagram: "finish", a: "Dry 20 mins", b: "Desk Organizer", text: "Let dry completely and fill with pens, markers, and scissors!", voice: "Step 4. Let your pen stand dry for twenty minutes, then load it up with pens and stationery." }
          ]
        }
      ]
    },
    {
      categoryKey: "old_keyboard",
      categoryLabel: "Old Keyboards & E-Waste",
      projects: [
        {
          id: "keyboard_wall_art",
          title: "Pixel Mosaic Keycap Wall Art",
          difficulty: "Easy",
          time: "35 mins",
          materials: ["1 Dead/broken computer keyboard", "Scrap cardboard backing frame", "Strong craft glue / hot glue", "Damp cloth & soap bowl"],
          safety: "Unplug the keyboard first. Use a flat key puller or butter knife gently—wear glasses in case a keycap pops fast.",
          steps: [
            { title: "Remove Keys Carefully", diagram: "cut", a: "Old Keyboard", b: "Loose Keycaps", text: "Gently pry under each keycap with a flat tool or key puller until all keys pop off safely.", voice: "Step 1. Make sure the keyboard is unplugged, then gently pry under each keycap to pop the keys off carefully." },
            { title: "Clean & Sort by Color", diagram: "sort", a: "Soapy Bowl", b: "Color Piles", text: "Soak the keycaps in warm soapy water for 5 minutes, dry them on a towel, and sort by color or letter.", voice: "Step 2. Wash the keys in warm soapy water, dry them thoroughly, and sort them into color or alphabet piles." },
            { title: "Apply Glue to Key Backs", diagram: "glue", a: "Key Back", b: "Cardboard Base", text: "Arrange your pattern (like 'INDIA', a heart, or pixel wave) on scrap cardboard and dab glue onto the back of each key.", voice: "Step 3. Lay out your design first, then apply a drop of strong glue to the back of each keycap." },
            { title: "Press Into Pattern & Mount", diagram: "finish", a: "Pattern Grid", b: "Wall Art Frame", text: "Stick the keys tightly in rows onto your framed board or wall strip and let cure for 1 hour.", voice: "Step 4. Press each key firmly onto the backing board in your chosen pattern and mount your pixel art!" }
          ]
        },
        {
          id: "keyboard_planter_tray",
          title: "Succulent Desk Tray from Keyboard Shell",
          difficulty: "Medium",
          time: "45 mins",
          materials: ["Keyboard bottom plastic shell", "Small pebbles & cactus soil", "2–3 tiny succulents", "Screwdriver"],
          safety: "Remove all internal circuit sheets and metal weights for e-waste recycling before adding soil.",
          steps: [
            { title: "Unscrew & Recycle Circuit Board", diagram: "cut", a: "Back Screws", b: "E-Waste PCB", text: "Open the back screws and remove the green circuit board (send PCB to E-Waste drop-off!).", voice: "Step 1. Unscrew the back of the keyboard and remove the internal circuit sheet for proper e-waste drop-off." },
            { title: "Line Base with Pebbles", diagram: "sort", a: "Plastic Shell", b: "Drainage Stones", text: "Add a thin layer of small gravel along the deep key channels for drainage.", voice: "Step 2. Spread a shallow layer of small pebbles inside the empty keyboard tray for drainage." },
            { title: "Pack Soil Around Channels", diagram: "glue", a: "Potting Mix", b: "Level Bed", text: "Fill the tray with dry succulent soil and mist lightly.", voice: "Step 3. Fill the channels with light potting soil and press gently." },
            { title: "Plant Mini Succulents", diagram: "finish", a: "Succulents", b: "Eco Desk Tray", text: "Nestle tiny jade or haworthia plants into the soil pockets and place near a bright window.", voice: "Step 4. Plant your mini succulents along the keyboard row and enjoy your living desk piece!" }
          ]
        }
      ]
    },
    {
      categoryKey: "cardboard_box",
      categoryLabel: "Cardboard & Pizza Boxes",
      projects: [
        {
          id: "cardboard_organizer",
          title: "Modular Desk Storage & File Box",
          difficulty: "Easy",
          time: "25 mins",
          materials: ["Delivery cardboard box / clean pizza box lid", "Old newspaper or gift wrap scraps", "Scissors, ruler & glue"],
          safety: "Keep fingers clear of box cutters; cut away from your body on a scrap cardboard mat.",
          steps: [
            { title: "Measure & Cut Angled Sides", diagram: "cut", a: "Delivery Box", b: "Slanted Rack", text: "Draw a diagonal line on both sides of the box and cut out the front flap to create an open magazine/file rack.", voice: "Step 1. Mark a clean diagonal slant on the sides of your cardboard box and cut away the top front section." },
            { title: "Add Inner Dividers", diagram: "sort", a: "Scrap Flaps", b: "2 Slots", text: "Use the cut-off cardboard flaps as vertical inner dividers taped inside.", voice: "Step 2. Reuse the leftover cardboard flaps as inner dividers for notebooks and folders." },
            { title: "Wrap with Newspaper or Fabric", diagram: "glue", a: "Glue Brush", b: "Wrapped Finish", text: "Cover the outside with old kraft paper, comic pages, or scrap fabric using diluted white glue.", voice: "Step 3. Glue scrap paper or cloth neatly around the exterior for a clean designer look." },
            { title: "Label & Stack", diagram: "finish", a: "Craft Labels", b: "Modular Shelf", text: "Add paper labels to the front and arrange on your study table!", voice: "Step 4. Add a simple front label and organize your books and bills neatly!" }
          ]
        },
        {
          id: "cardboard_wall_decor",
          title: "3D Geometric Wall Mandalas",
          difficulty: "Medium",
          time: "40 mins",
          materials: ["Corrugated cardboard sheets", "Compass or plate for circles", "Acrylic/poster paint", "Glue"],
          safety: "Use heavy scissors carefully when cutting thick corrugated edges.",
          steps: [
            { title: "Trace Concentric Rings", diagram: "cut", a: "Cardboard Sheet", b: "3 Rings", text: "Trace small, medium, and large circles using bowls and cut them into concentric rings.", voice: "Step 1. Trace three different sized circles using kitchen bowls and cut out neat cardboard rings." },
            { title: "Cut Cardboard Petal Strips", diagram: "sort", a: "1 cm Strips", b: "Teardrop Petals", text: "Cut 1 cm corrugated strips, curl them into teardrop shapes, and sort by size.", voice: "Step 2. Cut thin one-centimeter strips of cardboard and pinch them into uniform petal shapes." },
            { title: "Glue Geometric Layers", diagram: "glue", a: "Ring Base", b: "Mandala Layer", text: "Glue the petals symmetrically around the rings to build 3D depth.", voice: "Step 3. Glue your cardboard petals symmetrically around each ring to create layered 3D texture." },
            { title: "Paint & Hang", diagram: "finish", a: "Eco Paint", b: "Wall Decor", text: "Paint in terracotta, white, or indigo and hang with a small twine loop.", voice: "Step 4. Paint your mandala in earthy colors and hang it on the wall with a twine loop!" }
          ]
        }
      ]
    },
    {
      categoryKey: "glass_jar",
      categoryLabel: "Glass Jars & Bottles",
      projects: [
        {
          id: "glass_lantern",
          title: "Solar / Fairy-Light Mosaic Lantern",
          difficulty: "Easy",
          time: "20 mins",
          materials: ["Clean glass jam/pickle jar", "Battery fairy lights (or solar tea light)", "Colored tissue paper scraps / jute rope", "White glue"],
          safety: "Check the jar rim for chips before handling. Never use real candles inside glued paper jars—always use LED fairy lights.",
          steps: [
            { title: "Soak & Peel Sticky Labels", diagram: "sort", a: "Soapy Water", b: "Clear Jar", text: "Soak the glass jar in warm soapy water for 10 minutes and scrub off paper labels.", voice: "Step 1. Soak your glass jar in warm soapy water so the label peels off cleanly." },
            { title: "Apply Translucent Scrap Pattern", diagram: "glue", a: "Glue + Tissue", b: "Stained Glass", text: "Brush thinned white glue outside the jar and layer torn colored paper or dried leaves.", voice: "Step 2. Brush thin glue onto the outside of the jar and stick colorful tissue scraps or pressed leaves." },
            { title: "Wrap Neck with Jute Twine", diagram: "cut", a: "Jar Neck", b: "Twine Handle", text: "Tie twine tightly around the jar threads to form a hanging handle.", voice: "Step 3. Tie strong jute twine around the jar neck to create a hanging loop." },
            { title: "Drop In LED Fairy Lights", diagram: "finish", a: "LED String", b: "Glowing Lantern", text: "Place battery LED lights inside and switch on for warm balcony decor!", voice: "Step 4. Coil battery LED fairy lights inside and enjoy your glowing zero-waste lantern!" }
          ]
        },
        {
          id: "glass_spice_rack",
          title: "Chalkboard-Lid Kitchen Spice Organizer",
          difficulty: "Easy",
          time: "15 mins",
          materials: ["3–4 matching glass jars", "Black paint or matte paper circles", "White chalk / marker"],
          safety: "Dry jars 100% before filling with dry spices or pulses.",
          steps: [
            { title: "Wash & Sterilize Jars", diagram: "sort", a: "Warm Rinse", b: "Dry Jars", text: "Wash jars and metal lids thoroughly and air-dry completely.", voice: "Step 1. Wash and completely dry your glass jars and metal lids." },
            { title: "Make Chalkboard Labels on Lids", diagram: "glue", a: "Matte Circle", b: "Spice Name", text: "Glue dark paper circles or paint the lid tops matte black so you can write spice names.", voice: "Step 2. Stick dark paper circles onto each lid so you can label spices clearly." },
            { title: "Fill Dry Staples", diagram: "cut", a: "Spices/Pulses", b: "Airtight Seal", text: "Fill with jeera, haldi, chia seeds, or stationery clips.", voice: "Step 3. Fill the jars with dry kitchen spices or desk supplies." },
            { title: "Arrange in Drawer or Shelf", diagram: "finish", a: "Labelled Jars", b: "Zero-Waste Pantry", text: "Arrange neatly for an instant zero-plastic pantry upgrade.", voice: "Step 4. Arrange your labelled jars neatly for a zero-plastic kitchen!" }
          ]
        }
      ]
    },
    {
      categoryKey: "tin_can",
      categoryLabel: "Metal Cans & Foil Trays",
      projects: [
        {
          id: "tin_herb_trio",
          title: "Painted Hanging Balcony Herb Trio",
          difficulty: "Medium",
          time: "30 mins",
          materials: ["3 clean tin cans", "Hammer & nail (for drainage holes)", "Acrylic paint", "Rope or scrap wire"],
          safety: "Always wear thick gloves and file down any sharp metal lip inside the can rim before crafting.",
          steps: [
            { title: "Flatten Sharp Inner Rim", diagram: "cut", a: "Can Rim", b: "Safe Smooth Edge", text: "Use pliers to press down any sharp tin opener edges along the inside rim.", voice: "Step 1. Put on protective gloves and use pliers to flatten any sharp metal edges inside the rim." },
            { title: "Punch 3 Drainage Holes", diagram: "sort", a: "Can Bottom", b: "Drain Holes", text: "Place the can upside down on a scrap wood block and tap 3 small holes using a nail.", voice: "Step 2. Place the can upside down on scrap wood and tap three small drainage holes in the base." },
            { title: "Paint Base Coat", diagram: "glue", a: "Primer/Paint", b: "Colorful Cans", text: "Paint the outside in bright teal, yellow, or terracotta patterns.", voice: "Step 3. Paint the outside of your cans in bright weather-resistant colors." },
            { title: "Hang & Plant", diagram: "finish", a: "Soil + Mint", b: "Balcony Garden", text: "Punch two side holes near the top, tie rope, and plant mint or coriander!", voice: "Step 4. Thread rope through two top side holes, fill with soil, and hang your herb garden!" }
          ]
        }
      ]
    },
    {
      categoryKey: "old_clothes",
      categoryLabel: "Old Clothes & Denim",
      projects: [
        {
          id: "tshirt_tote",
          title: "No-Sew 10-Minute Market Tote Bag",
          difficulty: "Easy",
          time: "10 mins",
          materials: ["1 Old cotton T-shirt", "Fabric scissors", "Washable chalk"],
          safety: "Use sharp fabric scissors on a flat table, keeping your free hand flat away from the blades.",
          steps: [
            { title: "Cut Sleeves & Neckline", diagram: "cut", a: "T-Shirt", b: "Bag Handles", text: "Lay the T-shirt flat and cut off both sleeves and widen the collar into a U-shape for handles.", voice: "Step 1. Lay the old T-shirt flat and cut off both sleeves and the collar to form bag handles." },
            { title: "Cut Bottom Fringe Strips", diagram: "sort", a: "Bottom Hem", b: "3 cm Strips", text: "Cut 7 cm deep vertical slits every 3 cm along the bottom hem through both front and back layers.", voice: "Step 2. Cut even vertical fringe strips along the bottom hem through both layers of fabric." },
            { title: "Double-Knot Fringe Pairs", diagram: "glue", a: "Front + Back", b: "Closed Seam", text: "Tie each front strip to its matching back strip with a tight double knot, then tie adjacent knots to close gaps.", voice: "Step 3. Tie each front and back strip together with tight double knots to seal the bottom of the bag." },
            { title: "Flip Inside-Out & Shop Plastic-Free", diagram: "finish", a: "Hide Knots", b: "Reusable Tote", text: "Flip the shirt inside-out if you prefer hidden knots and carry groceries plastic-free!", voice: "Step 4. Flip the tote inside out if you want clean seams, and use it to replace plastic carry bags!" }
          ]
        }
      ]
    },
    {
      categoryKey: "paper_cup",
      categoryLabel: "Paper Cups & Cartons",
      projects: [
        {
          id: "cup_seed_starters",
          title: "Seedling Nursery & Cable Caddy",
          difficulty: "Easy",
          time: "15 mins",
          materials: ["Clean paper/plastic cups", "Cardboard shoebox", "Markers"],
          safety: "Wash dried beverage residue thoroughly so ants and mold stay away.",
          steps: [
            { title: "Rinse & Dry Cups", diagram: "sort", a: "Used Cups", b: "Clean Cups", text: "Rinse and air-dry 4–6 sturdy paper or plastic cups.", voice: "Step 1. Rinse and completely dry four to six used beverage cups." },
            { title: "Label Each Cup", diagram: "cut", a: "Marker Pen", b: "USB / AUX / Seeds", text: "Label cups for coiled charging cables OR poke bottom holes for tomato/marigold seed starting.", voice: "Step 2. Label each cup either for coiled desk cables or as labeled seedling pots." },
            { title: "Nest Inside Shoebox Tray", diagram: "glue", a: "Shoebox Base", b: "Grid Holder", text: "Arrange cups snugly inside an old shoebox lid so they never tip over.", voice: "Step 3. Place the cups snugly inside an old shoebox tray so they stay upright." },
            { title: "Fill & Reuse", diagram: "finish", a: "Organized Cables", b: "Zero Clutter", text: "Drop rolled USB cables or seed soil inside—instant zero-cost organizer!", voice: "Step 4. Drop your coiled cables or seeds inside for a tidy desk or windowsill!" }
          ]
        }
      ]
    },
    {
      categoryKey: "broken_electronics",
      categoryLabel: "Broken Electronics & Cables",
      projects: [
        {
          id: "pcb_coaster",
          title: "Resin-Free Circuit Board Coasters",
          difficulty: "Hard",
          time: "40 mins",
          materials: ["Dead motherboard/PCB", "Scrap cork or felt sheet", "Sandpaper & strong glue", "Safety mask & gloves"],
          safety: "ALWAYS wear a dust mask and safety glasses when filing/sanding circuit board edges—fiberglass dust irritates lungs. Never burn PCBs.",
          steps: [
            { title: "Remove Tall Capacitors", diagram: "cut", a: "Dead PCB", b: "Flat Board", text: "Clip off tall cylinders using wire cutters (store components for e-waste recycling).", voice: "Step 1. Put on gloves and glasses, then carefully snip tall components flat and keep scraps for e-waste drop-off." },
            { title: "Smooth Board Edges", diagram: "sort", a: "Sandpaper", b: "Rounded Corners", text: "Wet-sand the board edges outdoors while wearing a mask.", voice: "Step 2. Lightly wet-sand the sharp fiberglass corners while wearing a dust mask." },
            { title: "Glue Felt Backing", diagram: "glue", a: "Old Cloth/Cork", b: "Scratch-Free Base", text: "Glue scrap felt or cork beneath the board so it protects your table.", voice: "Step 3. Glue scrap felt or cork onto the underside so the coaster won't scratch your table." },
            { title: "Display Tech Coaster", diagram: "finish", a: "Finished Coaster", b: "Geek Decor", text: "Wipe clean and use as an eye-catching tech coaster for cold drinks!", voice: "Step 4. Wipe clean and show off your upcycled circuit board coaster!" }
          ]
        }
      ]
    }
  ];

  // B2B Mandi Benchmark Rates across 5 Indian industrial clusters
  const MANDI_CLUSTERS = {
    "Delhi NCR": {
      hub: "Delhi NCR (Okhla / Bhiwadi / Bawana)",
      rates: [
        { material: "PET Bales (Clear)", price: "₹44/kg", trend: "+3.2%" },
        { material: "OCC Cardboard", price: "₹16.5/kg", trend: "+1.1%" },
        { material: "HDPE Regrind", price: "₹68/kg", trend: "+2.4%" },
        { material: "E-Waste PCB Mix", price: "₹210/kg", trend: "+4.8%" },
        { material: "Aluminum UBC", price: "₹142/kg", trend: "+1.9%" }
      ]
    },
    "Mumbai-Pune": {
      hub: "Mumbai-Pune (Taloja / Chakan / Bhosari)",
      rates: [
        { material: "PET Bales (Clear)", price: "₹46/kg", trend: "+2.8%" },
        { material: "OCC Cardboard", price: "₹17.2/kg", trend: "+0.8%" },
        { material: "HDPE Regrind", price: "₹71/kg", trend: "+3.0%" },
        { material: "E-Waste PCB Mix", price: "₹225/kg", trend: "+5.1%" },
        { material: "Aluminum UBC", price: "₹146/kg", trend: "+2.2%" }
      ]
    },
    "Kolkata-Howrah": {
      hub: "Kolkata-Howrah (Dhulagarh / Bantala)",
      rates: [
        { material: "PET Bales (Clear)", price: "₹41/kg", trend: "+1.9%" },
        { material: "OCC Cardboard", price: "₹15.8/kg", trend: "+0.6%" },
        { material: "HDPE Regrind", price: "₹64/kg", trend: "+1.5%" },
        { material: "E-Waste PCB Mix", price: "₹198/kg", trend: "+3.4%" },
        { material: "Aluminum UBC", price: "₹139/kg", trend: "+1.4%" }
      ]
    },
    "Bengaluru": {
      hub: "Bengaluru (Peenya / Bommasandra)",
      rates: [
        { material: "PET Bales (Clear)", price: "₹45/kg", trend: "+2.5%" },
        { material: "OCC Cardboard", price: "₹16.9/kg", trend: "+1.4%" },
        { material: "HDPE Regrind", price: "₹69/kg", trend: "+2.1%" },
        { material: "E-Waste PCB Mix", price: "₹232/kg", trend: "+6.0%" },
        { material: "Aluminum UBC", price: "₹144/kg", trend: "+1.8%" }
      ]
    },
    "Ahmedabad": {
      hub: "Ahmedabad (Naroda / Vatva GIDC)",
      rates: [
        { material: "PET Bales (Clear)", price: "₹47/kg", trend: "+3.6%" },
        { material: "OCC Cardboard", price: "₹17.0/kg", trend: "+1.2%" },
        { material: "HDPE Regrind", price: "₹73/kg", trend: "+2.9%" },
        { material: "E-Waste PCB Mix", price: "₹214/kg", trend: "+4.0%" },
        { material: "Aluminum UBC", price: "₹145/kg", trend: "+2.0%" }
      ]
    }
  };

  const INITIAL_B2B_LISTINGS = [
    {
      id: "LOT-IN-101",
      title: "Grade-A Clear PET Bottle Bales (Hot-Wash Ready)",
      category: "Plastics",
      sellerName: "Apex Beverage Bottling Plant",
      sellerTier: "Verified Industrial Generator",
      city: "Delhi NCR",
      distanceKm: 18,
      qtyKg: 4500,
      moqKg: 1000,
      askPrice: 45,
      purity: 97,
      contaminationNotes: "< 2.5% cap/label residue; dry baled",
      packaging: "Baled (180 kg/bale)",
      pricingMode: "Instant Fixed Price",
      eprEligible: true,
      gstReady: true,
      ewayReady: true,
      loadingDock: true
    },
    {
      id: "LOT-IN-102",
      title: "OCC Corrugated Cardboard Cartons (Dry Press)",
      category: "Paper & Cardboard",
      sellerName: "Metro E-Com Fulfillment Hub",
      sellerTier: "Verified Commercial Complex",
      city: "Mumbai-Pune",
      distanceKm: 24,
      qtyKg: 8000,
      moqKg: 2000,
      askPrice: 17,
      purity: 95,
      contaminationNotes: "< 4% tape/strapping; zero food moisture",
      packaging: "Baled (250 kg/bale)",
      pricingMode: "Open Live Auction (24h)",
      eprEligible: true,
      gstReady: true,
      ewayReady: true,
      loadingDock: true
    },
    {
      id: "LOT-IN-103",
      title: "Segregated IT Motherboards & Copper Cables",
      category: "E-Waste",
      sellerName: "FinTech Campus Facility Mgmt",
      sellerTier: "CPCB Registered Aggregator",
      city: "Bengaluru",
      distanceKm: 12,
      qtyKg: 1200,
      moqKg: 250,
      askPrice: 228,
      purity: 93,
      contaminationNotes: "Batteries removed; sorted PCB & copper",
      packaging: "Palletized Gaylord Boxes",
      pricingMode: "Open Live Auction (48h)",
      eprEligible: true,
      gstReady: true,
      ewayReady: true,
      loadingDock: true
    },
    {
      id: "LOT-IN-104",
      title: "Crushed Aluminum UBC & Industrial Extrusion Scrap",
      category: "Metal Scrap",
      sellerName: "Kalyani Auto Ancillaries",
      sellerTier: "Verified Industrial Generator",
      city: "Ahmedabad",
      distanceKm: 31,
      qtyKg: 3200,
      moqKg: 500,
      askPrice: 145,
      purity: 98,
      contaminationNotes: "< 1.5% oil film; magnet-tested iron free",
      packaging: "Baled Briquettes",
      pricingMode: "Instant Fixed Price",
      eprEligible: false,
      gstReady: true,
      ewayReady: true,
      loadingDock: true
    },
    {
      id: "LOT-IN-105",
      title: "HDPE Blow-Molded Drum Regrind (Blue/Natural)",
      category: "Plastics",
      sellerName: "GreenPack Polymer Recyclers",
      sellerTier: "Verified Aggregator",
      city: "Kolkata-Howrah",
      distanceKm: 15,
      qtyKg: 2800,
      moqKg: 500,
      askPrice: 66,
      purity: 92,
      contaminationNotes: "Triple-rinsed; shredded 10mm flakes",
      packaging: "Jumbo FIBC Bags",
      pricingMode: "Instant Fixed Price",
      eprEligible: true,
      gstReady: true,
      ewayReady: true,
      loadingDock: false
    },
    {
      id: "LOT-IN-106",
      title: "Clean Husk & Rice Straw Agri-Biomass Pellets",
      category: "Organic/Agri-Waste",
      sellerName: "Kisan FPO Agro Cluster",
      sellerTier: "Verified Rural Cooperative",
      city: "Delhi NCR",
      distanceKm: 42,
      qtyKg: 12000,
      moqKg: 3000,
      askPrice: 9,
      purity: 94,
      contaminationNotes: "< 8% moisture; zero plastic twine",
      packaging: "Loose / 50kg Sacks",
      pricingMode: "Instant Fixed Price",
      eprEligible: false,
      gstReady: true,
      ewayReady: true,
      loadingDock: true
    }
  ];

  const INITIAL_B2B_DEALS = [
    {
      id: "DEAL-9042",
      lotTitle: "Grade-A Clear PET Bottle Bales",
      qtyKg: 2000,
      agreedPrice: 44,
      totalInr: 88000,
      buyerName: "EcoFiber Textiles Pvt Ltd",
      sellerName: "Apex Beverage Bottling Plant",
      stage: 3, // 1..4
      eprTonnes: 2.0,
      gstNo: "07AABCU9603R1ZM"
    }
  ];

  const DROPOFF_HUBS = [
    { id: "hub-1", name: "Okhla Material Recovery Facility (MRF)", type: "Recycling Hub", city: "New Delhi", pin: "110020", accepts: "Plastics, Cardboard, Metal, Glass", hours: "8 AM – 7 PM", phone: "011-2681-4400" },
    { id: "hub-2", name: "Karo Sambhav E-Waste Drop Point", type: "E-Waste Point", city: "Bengaluru", pin: "560001", accepts: "Laptops, Batteries, Chargers, LED Bulbs", hours: "10 AM – 6 PM", phone: "080-4123-7788" },
    { id: "hub-3", name: "Bandra West RWA Community Compost Pit", type: "Composting Spot", city: "Mumbai", pin: "400050", accepts: "Kitchen Wet Waste, Garden Leaves", hours: "7 AM – 8 PM", phone: "022-2640-1122" },
    { id: "hub-4", name: "Doorstep Kabadiwala & Bulk Scrap Pickup", type: "Scrap Pickup", city: "Kolkata", pin: "700001", accepts: "Newspapers, Iron, PET, Appliances", hours: "9 AM – 6 PM", phone: "033-2248-5599" },
    { id: "hub-5", name: "Sabarmati Riverfront Sunday Cleanup Drive", type: "Cleanup Drive", city: "Ahmedabad", pin: "380001", accepts: "Volunteers, Gloves & Bags Provided", hours: "Sun 6:30 AM", phone: "079-2658-9001" }
  ];

  const INITIAL_CHECKINS = [
    { id: "CHK-1", title: "Sector 18 Market Backlane Dumping", location: "Noida • 201301", reporter: "GreenRWA Youth Club", status: "Cleaned & Verified", date: "Today, 9:15 AM", notes: "14 bags of dry plastic sorted & sent to MRF." },
    { id: "CHK-2", title: "Canal Road Overflowing Corner", location: "Indiranagar • 560038", reporter: "Citizen Check-In", status: "Drive Scheduled", date: "Yesterday", notes: "Weekend volunteer drive confirmed for Saturday 7 AM." },
    { id: "CHK-3", title: "Railway Crossing Debris Pile", location: "Howrah • 711101", reporter: "Ward 12 Volunteer", status: "Reported Hotspot", date: "2 days ago", notes: "Needs municipal dumper truck + C&D segregation." }
  ];

  const MUNICIPAL_HELPLINES = [
    { city: "All-India Swachhata Helpline", code: "1969", desc: "National urban sanitation & waste pickup helpline", pinPrefix: "All" },
    { city: "Delhi (MCD Civic Helpline)", code: "155305", desc: "Municipal Corporation of Delhi sanitation desk", pinPrefix: "110" },
    { city: "Mumbai (BMC Disaster & Waste)", code: "1916", desc: "Brihanmumbai Municipal Corporation control room", pinPrefix: "400" },
    { city: "Bengaluru (BBMP Sahaaya)", code: "1533", desc: "Bruhat Bengaluru Mahanagara Palike waste grievance", pinPrefix: "560" },
    { city: "Kolkata (KMC Helpline)", code: "155360", desc: "Kolkata Municipal Corporation solid waste cell", pinPrefix: "700" },
    { city: "Ahmedabad (AMC CCRS)", code: "155303", desc: "Ahmedabad Municipal Corporation civic line", pinPrefix: "380" }
  ];

  const BLOG_MYTHBUSTERS = [
    {
      tag: "Mythbuster #1",
      title: "Why a Greasy Pizza Box Behaves Differently from Clean Cardboard",
      summary: "Clean corrugated cardboard is gold for paper mills, but melted cheese and oil soak into wood fibers and ruin pulp bonding. Tear off the clean lid for Blue Recycle and compost or bin the greasy bottom!",
      tip: "Rule of thumb: If oil stain is larger than a coin, don't put it in dry paper recycling."
    },
    {
      tag: "Mythbuster #2",
      title: "The Hidden Plastic Inside Your Paper Chai / Coffee Cup",
      summary: "Paper cups don't leak because they are lined inside with ultra-thin polyethylene (PE) film. Standard paper recyclers reject them because separating that plastic takes specialized hydrapulpers.",
      tip: "Switch to steel/ceramic cups at work, or bin used paper cups in Landfill/Reject unless your campus collects lined cups separately."
    },
    {
      tag: "Mythbuster #3",
      title: "Why Shredded Paper Clogs Sorting Machines",
      summary: "Long intact paper sheets glide across MRF sorting screens. Tiny shredded confetti falls through cracks and mixes with broken glass and grit, making it unrecoverable.",
      tip: "Put shredded office paper inside a sealed paper bag marked 'Shredded' or use it as brown carbon layer in home compost!"
    },
    {
      tag: "Segregation Tip",
      title: "The 3-Second Rinse Rule That Saves Entire Recycling Bales",
      summary: "You don't need dishwasher-clean jars! A quick 3-second swirl with leftover dishwater removes curd, oil, and syrup so pests stay away and 100% of your PET/HDPE gets recycled.",
      tip: "Empty → Quick Rinse → Cap On & Flatten."
    }
  ];

  return {
    RULE_PROFILES,
    SAMPLE_ITEMS,
    WASTE_DEX_50,
    TRICKY_QUIZ,
    UPCYCLE_CATALOG,
    MANDI_CLUSTERS,
    INITIAL_B2B_LISTINGS,
    INITIAL_B2B_DEALS,
    DROPOFF_HUBS,
    INITIAL_CHECKINS,
    MUNICIPAL_HELPLINES,
    BLOG_MYTHBUSTERS
  };
})();
