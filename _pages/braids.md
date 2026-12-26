---
layout: page
permalink: /braids/
title: Braids
description: A calculator for the concatenation of braids with four strands.
nav: true
nav_order: 6
---

This page provides a calculator for the concatenation of braids with four strands. You write a product of braids, and the calculator draws it in three dimensions in two ways, side by side:

- on the left, the **concatenation**: the factors are stacked on top of each other, from bottom to top, in the order in which you wrote them;
- on the right, the **product braid**: the same braid, pulled tight by an isotopy which fixes its endpoints.

The building blocks are the elementary pure braids $$x_{ij}$$ (with $$1 \leq i < j \leq 4$$), which generate the pure braid group $$P_4$$, together with the half twists $$\sigma_1, \sigma_2, \sigma_3$$, which generate the braid group $$B_4$$. The precise [conventions](#conventions) are given below the calculator.

#### How to use it

- **Add a factor** by clicking on its button, or by dragging the button to the desired place in the product.
- **Reorder the factors** by dragging them inside the box. Drag a factor out of the box to remove it.
- **Invert or remove a factor** by selecting it first, then using the corresponding button.
- **Insert a commutator** $$(g,h) = ghg^{-1}h^{-1}$$ and fill in its two slots. Each slot accepts a single braid, a product of braids, or another commutator.
- **Move around the braids** with the mouse: both pictures turn together. Each colour follows one strand from bottom to top, and a strand passing behind another one remains visible through it.

{% include braids.liquid %}

#### Conventions

- Braids are read from bottom to top, and words from left to right: in the product $$gh$$, the braid $$g$$ is at the bottom and $$h$$ is stacked on top of it.
- In $$\sigma_i$$, seen from the front, the strand starting at position $$i$$ at the bottom crosses in front of the other one to reach position $$i+1$$.
- In $$x_{ij}$$, the strand $$j$$ passes behind the intermediate strands, makes one full turn around the strand $$i$$, and returns the same way. In other words,

$$x_{ij} = \sigma_{j-1} \cdots \sigma_{i+1} \, \sigma_i^{2} \, \sigma_{i+1}^{-1} \cdots \sigma_{j-1}^{-1}.$$

#### Examples to try

- The product $$x_{12}x_{13}x_{23} = (\sigma_1\sigma_2)^3$$, shown when the page opens, is the full twist of the first three strands.
- The commutator $$(x_{14},x_{23})$$ comes undone, since these two braids commute, whereas $$(x_{13},x_{24})$$ does not.

---

This calculator was created using [Claude](https://claude.ai).
