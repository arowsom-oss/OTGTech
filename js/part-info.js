// part-info.js
// The words that show when someone taps a part of the 3D model on the Specs page (see inside.js).
// Names, materials and jobs come from the 3D design files. If the design changes, change them here too.
//
// How to read a line:
//   part_name: [name people see, what it's made of, what it does]
//
// The first word matches the part's name in the model. Copies share one line: "cell" covers cell_0 to cell_3.
// The middle and right panels are built the same way, so "felt" covers middle_felt and right_felt.

const PART_INFO = {
  "Outside": {
    left_top: ["Leather top", "Full-grain leather", "The surface you see and touch on the left panel. It has openings for the pads, ports and phone stand."],
    left_shell: ["Left leather shell", "Full-grain leather", "Wraps the bottom and sides of the left panel. It has the opening for the charging cable."],
    left_stitching: ["Left stitching", "Waxed polyester thread", "Sews the leather on the left panel together. The thread sits in a groove."],
    back_stitching: ["Back edge stitching", "Waxed polyester thread", "Sews the back edge, where the strap is attached."],
    border: ["Leather border", "Full-grain leather", "Frames the felt on the middle and right panels."],
    felt: ["Wool felt", "Wool felt", "The soft blue-gray surface on the middle and right panels."],
    felt_stitching: ["Felt panel stitching", "Waxed polyester thread", "Sews the leather border down around the felt."],
    felt_shell: ["Felt panel shell", "Full-grain leather", "Wraps the bottom and sides of the middle and right panels."],
    hinge_web: ["Hinge", "Full-grain leather", "The strip that bends when the middle panel folds over the left one."],
    hinge_flap: ["Hinge flaps", "Full-grain leather", "The hinge strip's edges. They are glued under the leather of the panels on each side."]
  },
  "Strap": {
    band: ["Strap", "Full-grain leather", "Goes over the top of the closed stack to hold it shut."],
    band_front: ["Strap front", "Full-grain leather", "The end you pull. The magnet and the hook plate are sewn in here."],
    band_back: ["Strap back", "Full-grain leather", "The part of the strap that runs up the back."],
    band_tab: ["Strap tab", "Full-grain leather", "Sewn and riveted to the back edge, so the strap stays attached."],
    band_stitching: ["Strap stitching", "Waxed polyester thread", "Sews the edges of the strap."],
    badge: ["OTG badge", "Zinc alloy", "The round logo on the strap."],
    clasp_magnet: ["Strap magnets", "Neodymium magnet", "One in the strap and one in the panel. They pull the strap into place."],
    strap_hook: ["Hook plate", "Spring steel", "Two small hooks that catch when the strap is pulled. Push the flap down to let them out."],
    strap_strike: ["Catch plate", "Stainless steel", "Holds the panel's magnet and gives the hooks an edge to catch on."],
    strap_anchor: ["Strap anchor", "Stainless steel", "Sits behind the leather at the back and takes the strap's pull."],
    strap_rivet: ["Strap rivets", "Stainless steel", "Four rivets that fasten the strap to its anchor."]
  },
  "Phone stand": {
    stand_face: ["Phone stand", "Full-grain leather", "Your phone rests here. A pressed ring shows where the magnets are."],
    stand_magnets: ["Phone magnets", "Neodymium magnet", "A ring of magnets that lines your phone up with the charging coil."],
    stand_coil: ["Phone coil", "Copper", "Sends power to the phone without a cable."],
    stand_ferrite: ["Phone coil shield", "Ferrite", "Keeps the coil's magnetic field out of the metal behind it."],
    stand_back: ["Stand plate", "Aluminum", "The stiff back of the stand. It has a pocket for the magnets and the coil."],
    stand_prop: ["Stand leg", "Aluminum", "Swings out to hold the stand up. Its foot slides in the rails."],
    stand_rails: ["Stand rails", "Glass-filled nylon", "The track for the stand's leg. It also holds the hinge pin and the latch."],
    stand_latch: ["Stand latch", "Spring steel", "Springs up behind the leg to keep it open. Press it down to fold the stand."],
    stand_pin: ["Stand hinge pin", "Stainless steel", "The stand turns on this pin."],
    prop_pin: ["Leg pins", "Stainless steel", "The stand's leg turns on these two pins."],
    stand_lead: ["Phone coil cable, lower", "Silicone-covered copper wire", "Carries power from the charging board toward the stand."],
    stand_lead_top: ["Phone coil cable, upper", "Silicone-covered copper wire", "Carries power up the stand to the phone coil."],
    stand_grommet: ["Stand cable grip", "Silicone rubber", "Grips the cable, so a pull stops here and not at the coil."],
    wall_grommet: ["Pocket cable seal", "Silicone rubber", "Grips the cable where it goes through the pocket's wall, and closes the gap around it."]
  },
  "Watch and earbuds pads": {
    watch_cap: ["Watch pad top", "Silicone rubber", "A soft, shallow dish shaped like the back of a watch."],
    watch_magnet: ["Watch magnet", "Neodymium magnet", "Centers the watch on the coil."],
    magnet_plate: ["Watch magnet holder", "Polycarbonate plastic", "Snaps in over the magnet to hold it, so it doesn't depend on glue."],
    watch_coil: ["Watch coil", "Copper", "Sends power to the watch."],
    watch_ferrite: ["Watch coil shield", "Ferrite", "Keeps the coil's magnetic field out of the metal below."],
    watch_body: ["Watch pad base", "Polycarbonate plastic", "Holds the watch coil, shield and magnet together."],
    watch_lead: ["Watch coil cable", "Silicone-covered copper wire", "Connects the watch coil to the charging board."],
    earbuds_cap: ["Earbuds pad top", "Silicone rubber", "Has a shallow dip so the earbuds case stays put."],
    earbuds_coil: ["Earbuds coil", "Copper", "Sends power to the earbuds case."],
    earbuds_ferrite: ["Earbuds coil shield", "Ferrite", "Keeps the coil's magnetic field out of the metal below."],
    earbuds_body: ["Earbuds pad base", "Polycarbonate plastic", "Holds the earbuds coil and shield."],
    earbuds_lead: ["Earbuds coil cable", "Silicone-covered copper wire", "Connects the earbuds coil to the charging board."]
  },
  "Power and ports": {
    power_inlet: ["USB-C power in", "Stainless steel", "Where the charging cable plugs in, on the left edge."],
    power_board: ["Power board", "Circuit board", "Takes the power coming in and shares it out to everything else."],
    coil_board: ["Charging board", "Circuit board", "Runs the three wireless charging coils."],
    board_lead: ["Board cable", "Silicone-covered copper wire", "Connects the power board to the charging board."],
    port_housing: ["Port housing", "Rubber", "Holds the USB ports in a well, so plugs lie flat."],
    port_board: ["Port board", "Circuit board", "The three USB ports are mounted on this."],
    usb_c: ["USB-C ports", "Stainless steel", "Two USB-C ports for charging with a cable."],
    usb_a: ["USB-A port", "Stainless steel", "One USB-A port for older cables."],
    port_lead: ["Port cable", "Silicone-covered copper wire", "Connects the port board to the power board."],
    port_seal: ["Port seal", "Silicone rubber", "Fills the space under the port board. It is meant to keep things from getting in from below."],
    port_grommet: ["Port cable seal", "Silicone rubber", "Seals the hole where the port cable goes through, and grips the cable."],
    shut_sensor: ["Shut-off sensor", "Circuit board", "Senses a magnet when the PortaFold is folded. It is meant to switch charging off."],
    shut_magnet: ["Shut-off magnet", "Neodymium magnet", "Sits in the right panel. The shut-off sensor looks for it."]
  },
  "Battery": {
    battery_door: ["Battery door", "Aluminum", "Covers the battery. It rests on the frame, so an elbow doesn't press on the cells."],
    door_leather: ["Door leather", "Full-grain leather", "Covers the battery door and carries the battery label."],
    door_screw: ["Door screws", "Brass", "Four screws that hold the battery door on."],
    pack_lid: ["Battery lid", "Stainless steel", "Closes the top of the battery case."],
    cell: ["Battery cells", "Lithium-ion pouch cells", "Four flat cells, side by side. Together they store about 74 Wh."],
    foam: ["Battery foam", "Silicone foam", "Gives way as the cells swell a little with age."],
    pack_board: ["Protection board", "Circuit board", "Watches over the battery. It is meant to cut the power if something goes wrong."],
    temp_sensor: ["Temperature sensor", "Epoxy", "Taped to a cell on the warmest side of the battery, to measure how hot it gets."],
    pack_tray: ["Battery case", "Aluminum", "The metal tray that holds the cells and the protection board."],
    lead_grommet: ["Battery cable seal", "Silicone rubber", "Protects the cable where it leaves the battery case."],
    battery_lead: ["Battery cable", "Silicone-covered copper wire", "Two thick power wires and a thin sensor cable, from the battery to the power board."],
    battery_plug: ["Battery plug", "Nylon", "The end of the battery cable. It lets the battery be unplugged."],
    battery_socket: ["Battery socket", "Nylon", "The battery plugs in here, on the edge of the power board."]
  },
  "Frame": {
    chassis: ["Frame", "Glass-filled nylon", "The skeleton of the left panel. Its walls make a bay for each part."],
    top_plate: ["Stiff top plate", "Glass fiber sheet", "Keeps the top flat. It isn't metal, so the charging coils can work next to it."],
    base_plate: ["Base plate", "Aluminum", "The bottom of the left panel. It also spreads out heat from the circuit boards."],
    thermal_pads: ["Heat pads", "Soft silicone pads", "Carry heat from the circuit boards down to the base plate."],
    core: ["Honeycomb core", "Glass-filled nylon", "Keeps the middle and right panels stiff and light."],
    core_skin: ["Core cover sheet", "Glass fiber sheet", "A thin, stiff sheet between the honeycomb and the felt."],
    base_screw: ["Base screws", "Stainless steel", "Six screws that hold the base plate on."],
    board_screw: ["Board screws", "Stainless steel", "Eight screws that hold the circuit boards down."],
    standoff: ["Board posts", "Stainless steel", "Eight small posts that hold the circuit boards up off the base plate."]
  }
};
