// "Slowly" beside the answer says it slowly there and then, and the reader stays where they are. Without scripts it is a link to the drawing.
const near = document.querySelector('.answer a[href="#slowly"]'), slow = document.querySelector('#slowly [data-seq]');
if (near && slow) {
  near.addEventListener('click', (e) => { e.preventDefault(); slow.click(); });
  new MutationObserver(() => near.classList.toggle('on', slow.classList.contains('on'))).observe(slow, { attributes: true, attributeFilter: ['class'] });
}
