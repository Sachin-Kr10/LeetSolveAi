
USE leetsolveai;

-- LeetCode Top Interview 150
-- 150 questions in original order

INSERT INTO dsa_questions
(title, category, difficulty, leetcode_url, order_index)
VALUES
('Merge Sorted Array', 'Array / String', 'Easy', 'https://leetcode.com/problems/merge-sorted-array/', 1),
('Remove Element', 'Array / String', 'Easy', 'https://leetcode.com/problems/remove-element/', 2),
('Remove Duplicates from Sorted Array', 'Array / String', 'Easy', 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/', 3),
('Remove Duplicates from Sorted Array II', 'Array / String', 'Medium', 'https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/', 4),
('Majority Element', 'Array / String', 'Easy', 'https://leetcode.com/problems/majority-element/', 5),
('Rotate Array', 'Array / String', 'Medium', 'https://leetcode.com/problems/rotate-array/', 6),
('Best Time to Buy and Sell Stock', 'Array / String', 'Easy', 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', 7),
('Best Time to Buy and Sell Stock II', 'Array / String', 'Medium', 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/', 8),
('Jump Game', 'Array / String', 'Medium', 'https://leetcode.com/problems/jump-game/', 9),
('Jump Game II', 'Array / String', 'Medium', 'https://leetcode.com/problems/jump-game-ii/', 10),
('H-Index', 'Array / String', 'Medium', 'https://leetcode.com/problems/h-index/', 11),
('Insert Delete GetRandom O(1)', 'Array / String', 'Medium', 'https://leetcode.com/problems/insert-delete-getrandom-o-1/', 12),
('Product of Array Except Self', 'Array / String', 'Medium', 'https://leetcode.com/problems/product-of-array-except-self/', 13),
('Gas Station', 'Array / String', 'Medium', 'https://leetcode.com/problems/gas-station/', 14),
('Candy', 'Array / String', 'Hard', 'https://leetcode.com/problems/candy/', 15),
('Trapping Rain Water', 'Array / String', 'Hard', 'https://leetcode.com/problems/trapping-rain-water/', 16),
('Roman to Integer', 'Array / String', 'Easy', 'https://leetcode.com/problems/roman-to-integer/', 17),
('Integer to Roman', 'Array / String', 'Medium', 'https://leetcode.com/problems/integer-to-roman/', 18),
('Length of Last Word', 'Array / String', 'Easy', 'https://leetcode.com/problems/length-of-last-word/', 19),
('Longest Common Prefix', 'Array / String', 'Easy', 'https://leetcode.com/problems/longest-common-prefix/', 20),
('Reverse Words in a String', 'Array / String', 'Medium', 'https://leetcode.com/problems/reverse-words-in-a-string/', 21),
('Zigzag Conversion', 'Array / String', 'Medium', 'https://leetcode.com/problems/zigzag-conversion/', 22),
('Find the Index of the First Occurrence in a String', 'Array / String', 'Easy', 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/', 23),
('Text Justification', 'Array / String', 'Hard', 'https://leetcode.com/problems/text-justification/', 24),

('Valid Palindrome', 'Two Pointers', 'Easy', 'https://leetcode.com/problems/valid-palindrome/', 25),
('Is Subsequence', 'Two Pointers', 'Easy', 'https://leetcode.com/problems/is-subsequence/', 26),
('Two Sum II - Input Array Is Sorted', 'Two Pointers', 'Medium', 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', 27),
('Container With Most Water', 'Two Pointers', 'Medium', 'https://leetcode.com/problems/container-with-most-water/', 28),
('3Sum', 'Two Pointers', 'Medium', 'https://leetcode.com/problems/3sum/', 29),

('Minimum Size Subarray Sum', 'Sliding Window', 'Medium', 'https://leetcode.com/problems/minimum-size-subarray-sum/', 30),
('Longest Substring Without Repeating Characters', 'Sliding Window', 'Medium', 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', 31),
('Substring with Concatenation of All Words', 'Sliding Window', 'Hard', 'https://leetcode.com/problems/substring-with-concatenation-of-all-words/', 32),
('Minimum Window Substring', 'Sliding Window', 'Hard', 'https://leetcode.com/problems/minimum-window-substring/', 33),

('Valid Sudoku', 'Matrix', 'Medium', 'https://leetcode.com/problems/valid-sudoku/', 34),
('Spiral Matrix', 'Matrix', 'Medium', 'https://leetcode.com/problems/spiral-matrix/', 35),
('Rotate Image', 'Matrix', 'Medium', 'https://leetcode.com/problems/rotate-image/', 36),
('Set Matrix Zeroes', 'Matrix', 'Medium', 'https://leetcode.com/problems/set-matrix-zeroes/', 37),
('Game of Life', 'Matrix', 'Medium', 'https://leetcode.com/problems/game-of-life/', 38),

('Ransom Note', 'Hashmap', 'Easy', 'https://leetcode.com/problems/ransom-note/', 39),
('Isomorphic Strings', 'Hashmap', 'Easy', 'https://leetcode.com/problems/isomorphic-strings/', 40),
('Word Pattern', 'Hashmap', 'Easy', 'https://leetcode.com/problems/word-pattern/', 41),
('Valid Anagram', 'Hashmap', 'Easy', 'https://leetcode.com/problems/valid-anagram/', 42),
('Group Anagrams', 'Hashmap', 'Medium', 'https://leetcode.com/problems/group-anagrams/', 43),
('Two Sum', 'Hashmap', 'Easy', 'https://leetcode.com/problems/two-sum/', 44),
('Happy Number', 'Hashmap', 'Easy', 'https://leetcode.com/problems/happy-number/', 45),
('Contains Duplicate II', 'Hashmap', 'Easy', 'https://leetcode.com/problems/contains-duplicate-ii/', 46),
('Longest Consecutive Sequence', 'Hashmap', 'Medium', 'https://leetcode.com/problems/longest-consecutive-sequence/', 47),

('Summary Ranges', 'Intervals', 'Easy', 'https://leetcode.com/problems/summary-ranges/', 48),
('Merge Intervals', 'Intervals', 'Medium', 'https://leetcode.com/problems/merge-intervals/', 49),
('Insert Interval', 'Intervals', 'Medium', 'https://leetcode.com/problems/insert-interval/', 50),
('Minimum Number of Arrows to Burst Balloons', 'Intervals', 'Medium', 'https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/', 51),

('Valid Parentheses', 'Stack', 'Easy', 'https://leetcode.com/problems/valid-parentheses/', 52),
('Simplify Path', 'Stack', 'Medium', 'https://leetcode.com/problems/simplify-path/', 53),
('Min Stack', 'Stack', 'Medium', 'https://leetcode.com/problems/min-stack/', 54),
('Evaluate Reverse Polish Notation', 'Stack', 'Medium', 'https://leetcode.com/problems/evaluate-reverse-polish-notation/', 55),
('Basic Calculator', 'Stack', 'Hard', 'https://leetcode.com/problems/basic-calculator/', 56),

('Linked List Cycle', 'Linked List', 'Easy', 'https://leetcode.com/problems/linked-list-cycle/', 57),
('Add Two Numbers', 'Linked List', 'Medium', 'https://leetcode.com/problems/add-two-numbers/', 58),
('Merge Two Sorted Lists', 'Linked List', 'Easy', 'https://leetcode.com/problems/merge-two-sorted-lists/', 59),
('Copy List with Random Pointer', 'Linked List', 'Medium', 'https://leetcode.com/problems/copy-list-with-random-pointer/', 60),
('Reverse Linked List II', 'Linked List', 'Medium', 'https://leetcode.com/problems/reverse-linked-list-ii/', 61),
('Reverse Nodes in k-Group', 'Linked List', 'Hard', 'https://leetcode.com/problems/reverse-nodes-in-k-group/', 62),
('Remove Nth Node From End of List', 'Linked List', 'Medium', 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', 63),
('Remove Duplicates from Sorted List II', 'Linked List', 'Medium', 'https://leetcode.com/problems/remove-duplicates-from-sorted-list-ii/', 64),
('Rotate List', 'Linked List', 'Medium', 'https://leetcode.com/problems/rotate-list/', 65),
('Partition List', 'Linked List', 'Medium', 'https://leetcode.com/problems/partition-list/', 66),
('LRU Cache', 'Linked List', 'Medium', 'https://leetcode.com/problems/lru-cache/', 67),

('Maximum Depth of Binary Tree', 'Binary Tree General', 'Easy', 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', 68),
('Same Tree', 'Binary Tree General', 'Easy', 'https://leetcode.com/problems/same-tree/', 69),
('Invert Binary Tree', 'Binary Tree General', 'Easy', 'https://leetcode.com/problems/invert-binary-tree/', 70),
('Symmetric Tree', 'Binary Tree General', 'Easy', 'https://leetcode.com/problems/symmetric-tree/', 71),
('Construct Binary Tree from Preorder and Inorder Traversal', 'Binary Tree General', 'Medium', 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/', 72),
('Construct Binary Tree from Inorder and Postorder Traversal', 'Binary Tree General', 'Medium', 'https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/', 73),
('Populating Next Right Pointers in Each Node II', 'Binary Tree General', 'Medium', 'https://leetcode.com/problems/populating-next-right-pointers-in-each-node-ii/', 74),
('Flatten Binary Tree to Linked List', 'Binary Tree General', 'Medium', 'https://leetcode.com/problems/flatten-binary-tree-to-linked-list/', 75),
('Path Sum', 'Binary Tree General', 'Easy', 'https://leetcode.com/problems/path-sum/', 76),
('Sum Root to Leaf Numbers', 'Binary Tree General', 'Medium', 'https://leetcode.com/problems/sum-root-to-leaf-numbers/', 77),
('Binary Tree Maximum Path Sum', 'Binary Tree General', 'Hard', 'https://leetcode.com/problems/binary-tree-maximum-path-sum/', 78),
('Binary Search Tree Iterator', 'Binary Tree General', 'Medium', 'https://leetcode.com/problems/binary-search-tree-iterator/', 79),
('Count Complete Tree Nodes', 'Binary Tree General', 'Easy', 'https://leetcode.com/problems/count-complete-tree-nodes/', 80),
('Lowest Common Ancestor of a Binary Tree', 'Binary Tree General', 'Medium', 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', 81),

('Binary Tree Right Side View', 'Binary Tree BFS', 'Medium', 'https://leetcode.com/problems/binary-tree-right-side-view/', 82),
('Average of Levels in Binary Tree', 'Binary Tree BFS', 'Easy', 'https://leetcode.com/problems/average-of-levels-in-binary-tree/', 83),
('Binary Tree Level Order Traversal', 'Binary Tree BFS', 'Medium', 'https://leetcode.com/problems/binary-tree-level-order-traversal/', 84),
('Binary Tree Zigzag Level Order Traversal', 'Binary Tree BFS', 'Medium', 'https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/', 85),

('Minimum Absolute Difference in BST', 'Binary Search Tree', 'Easy', 'https://leetcode.com/problems/minimum-absolute-difference-in-bst/', 86),
('Kth Smallest Element in a BST', 'Binary Search Tree', 'Medium', 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', 87),
('Validate Binary Search Tree', 'Binary Search Tree', 'Medium', 'https://leetcode.com/problems/validate-binary-search-tree/', 88),

('Number of Islands', 'Graph General', 'Medium', 'https://leetcode.com/problems/number-of-islands/', 89),
('Surrounded Regions', 'Graph General', 'Medium', 'https://leetcode.com/problems/surrounded-regions/', 90),
('Clone Graph', 'Graph General', 'Medium', 'https://leetcode.com/problems/clone-graph/', 91),
('Evaluate Division', 'Graph General', 'Medium', 'https://leetcode.com/problems/evaluate-division/', 92),
('Course Schedule', 'Graph General', 'Medium', 'https://leetcode.com/problems/course-schedule/', 93),
('Course Schedule II', 'Graph General', 'Medium', 'https://leetcode.com/problems/course-schedule-ii/', 94),

('Snakes and Ladders', 'Graph BFS', 'Medium', 'https://leetcode.com/problems/snakes-and-ladders/', 95),
('Minimum Genetic Mutation', 'Graph BFS', 'Medium', 'https://leetcode.com/problems/minimum-genetic-mutation/', 96),
('Word Ladder', 'Graph BFS', 'Hard', 'https://leetcode.com/problems/word-ladder/', 97),

('Implement Trie (Prefix Tree)', 'Trie', 'Medium', 'https://leetcode.com/problems/implement-trie-prefix-tree/', 98),
('Design Add and Search Words Data Structure', 'Trie', 'Medium', 'https://leetcode.com/problems/design-add-and-search-words-data-structure/', 99),
('Word Search II', 'Trie', 'Hard', 'https://leetcode.com/problems/word-search-ii/', 100),

('Letter Combinations of a Phone Number', 'Backtracking', 'Medium', 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/', 101),
('Combinations', 'Backtracking', 'Medium', 'https://leetcode.com/problems/combinations/', 102),
('Permutations', 'Backtracking', 'Medium', 'https://leetcode.com/problems/permutations/', 103),
('Combination Sum', 'Backtracking', 'Medium', 'https://leetcode.com/problems/combination-sum/', 104),
('N-Queens II', 'Backtracking', 'Hard', 'https://leetcode.com/problems/n-queens-ii/', 105),
('Generate Parentheses', 'Backtracking', 'Medium', 'https://leetcode.com/problems/generate-parentheses/', 106),
('Word Search', 'Backtracking', 'Medium', 'https://leetcode.com/problems/word-search/', 107),

('Convert Sorted Array to Binary Search Tree', 'Divide & Conquer', 'Easy', 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/', 108),
('Sort List', 'Divide & Conquer', 'Medium', 'https://leetcode.com/problems/sort-list/', 109),
('Construct Quad Tree', 'Divide & Conquer', 'Medium', 'https://leetcode.com/problems/construct-quad-tree/', 110),
('Merge k Sorted Lists', 'Divide & Conquer', 'Hard', 'https://leetcode.com/problems/merge-k-sorted-lists/', 111),

('Maximum Subarray', 'Kadane''s Algorithm', 'Medium', 'https://leetcode.com/problems/maximum-subarray/', 112),
('Maximum Sum Circular Subarray', 'Kadane''s Algorithm', 'Medium', 'https://leetcode.com/problems/maximum-sum-circular-subarray/', 113),

('Search Insert Position', 'Binary Search', 'Easy', 'https://leetcode.com/problems/search-insert-position/', 114),
('Search a 2D Matrix', 'Binary Search', 'Medium', 'https://leetcode.com/problems/search-a-2d-matrix/', 115),
('Find Peak Element', 'Binary Search', 'Medium', 'https://leetcode.com/problems/find-peak-element/', 116),
('Search in Rotated Sorted Array', 'Binary Search', 'Medium', 'https://leetcode.com/problems/search-in-rotated-sorted-array/', 117),
('Find First and Last Position of Element in Sorted Array', 'Binary Search', 'Medium', 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/', 118),
('Find Minimum in Rotated Sorted Array', 'Binary Search', 'Medium', 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', 119),
('Median of Two Sorted Arrays', 'Binary Search', 'Hard', 'https://leetcode.com/problems/median-of-two-sorted-arrays/', 120),

('Kth Largest Element in an Array', 'Heap', 'Medium', 'https://leetcode.com/problems/kth-largest-element-in-an-array/', 121),
('IPO', 'Heap', 'Hard', 'https://leetcode.com/problems/ipo/', 122),
('Find K Pairs with Smallest Sums', 'Heap', 'Medium', 'https://leetcode.com/problems/find-k-pairs-with-smallest-sums/', 123),
('Find Median from Data Stream', 'Heap', 'Hard', 'https://leetcode.com/problems/find-median-from-data-stream/', 124),

('Add Binary', 'Bit Manipulation', 'Easy', 'https://leetcode.com/problems/add-binary/', 125),
('Reverse Bits', 'Bit Manipulation', 'Easy', 'https://leetcode.com/problems/reverse-bits/', 126),
('Number of 1 Bits', 'Bit Manipulation', 'Easy', 'https://leetcode.com/problems/number-of-1-bits/', 127),
('Single Number', 'Bit Manipulation', 'Easy', 'https://leetcode.com/problems/single-number/', 128),
('Single Number II', 'Bit Manipulation', 'Medium', 'https://leetcode.com/problems/single-number-ii/', 129),
('Bitwise AND of Numbers Range', 'Bit Manipulation', 'Medium', 'https://leetcode.com/problems/bitwise-and-of-numbers-range/', 130),

('Palindrome Number', 'Math', 'Easy', 'https://leetcode.com/problems/palindrome-number/', 131),
('Plus One', 'Math', 'Easy', 'https://leetcode.com/problems/plus-one/', 132),
('Factorial Trailing Zeroes', 'Math', 'Medium', 'https://leetcode.com/problems/factorial-trailing-zeroes/', 133),
('Sqrt(x)', 'Math', 'Easy', 'https://leetcode.com/problems/sqrtx/', 134),
('Pow(x, n)', 'Math', 'Medium', 'https://leetcode.com/problems/powx-n/', 135),
('Max Points on a Line', 'Math', 'Hard', 'https://leetcode.com/problems/max-points-on-a-line/', 136),

('Climbing Stairs', '1D DP', 'Easy', 'https://leetcode.com/problems/climbing-stairs/', 137),
('House Robber', '1D DP', 'Medium', 'https://leetcode.com/problems/house-robber/', 138),
('Word Break', '1D DP', 'Medium', 'https://leetcode.com/problems/word-break/', 139),
('Coin Change', '1D DP', 'Medium', 'https://leetcode.com/problems/coin-change/', 140),
('Longest Increasing Subsequence', '1D DP', 'Medium', 'https://leetcode.com/problems/longest-increasing-subsequence/', 141),

('Triangle', 'Multidimensional DP', 'Medium', 'https://leetcode.com/problems/triangle/', 142),
('Minimum Path Sum', 'Multidimensional DP', 'Medium', 'https://leetcode.com/problems/minimum-path-sum/', 143),
('Unique Paths II', 'Multidimensional DP', 'Medium', 'https://leetcode.com/problems/unique-paths-ii/', 144),
('Longest Palindromic Substring', 'Multidimensional DP', 'Medium', 'https://leetcode.com/problems/longest-palindromic-substring/', 145),
('Interleaving String', 'Multidimensional DP', 'Medium', 'https://leetcode.com/problems/interleaving-string/', 146),
('Edit Distance', 'Multidimensional DP', 'Medium', 'https://leetcode.com/problems/edit-distance/', 147),
('Best Time to Buy and Sell Stock III', 'Multidimensional DP', 'Hard', 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/', 148),
('Best Time to Buy and Sell Stock IV', 'Multidimensional DP', 'Hard', 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/', 149),
('Maximal Square', 'Multidimensional DP', 'Medium', 'https://leetcode.com/problems/maximal-square/', 150)

ON DUPLICATE KEY UPDATE
category = VALUES(category),
difficulty = VALUES(difficulty),
leetcode_url = VALUES(leetcode_url),
order_index = VALUES(order_index);

-- Verify total questions
SELECT COUNT(*) AS total_questions FROM dsa_questions;

-- Display all questions in original order
SELECT id, order_index, title, category, difficulty
FROM dsa_questions
ORDER BY order_index;
