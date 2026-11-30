/* within(root) gives a function that finds an element by id inside root:
     const $ = within(root);  $('grid')  */
export const within=root=>id=>root.querySelector('#'+id);
