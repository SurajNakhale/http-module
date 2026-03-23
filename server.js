
import http from "http"
import {URL} from "url";
const PORT = 3000

let todos = [
    {
        id: 1,
        task: 'complete whole assignment',
        description: 'http module built-in node js library',
        completed: false
    },
    {
        id: 2,
        task: 'go to gym',
        description: 'hello t00',
        completed: false
    }
]
let todoId = 3;

const server = http.createServer((req, res) => {
    
    const {method, url} = req;
    const parseUrl = new URL(url, `http://${req.headers.host}`)

    const pathname = parseUrl.pathname;
    
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    
    console.log(parseUrl)
    //prefligth check
    if(method === 'OPTIONS'){
        res.writeHead(204);
        res.end();
        return;
    }

   // get all the existing todos
    if(method === 'GET' && pathname === '/todos'){

        if(todos.length == 0){
            res.writeHead(404, {'Content-Type': 'text/plain'});
            res.end('no todo exist');
            return;
        }

        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({todos}));

    }
    //create new todos  
    else if(method === 'POST' && pathname === '/todos'){

        let data = '';
        req.on('data', chunk => {
            data += chunk.toString();
        })


        req.on('end', () => {
            const parsedData = JSON.parse(data);

            const { title, description } = parsedData;

            let newTodo = {
                id: todoId++,
                title: title,
                description: description,
                completed: false 
            }

            todos.push(newTodo);
            res.writeHead(201, { 'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                message: 'new todo added',
                todo: newTodo}))
        })
    } 
    //based of todo id retrieve todo
    else if(method === 'GET' && pathname === '/todo'){
        let id = Number(parseUrl.searchParams.get('id'));

            let todo = todos.find(t => t.id == id)
            
            if(!todo){
                res.writeHead(404, {'Content-Type': 'application/json'})
                res.end(JSON.stringify({"error": "Todo not found"}))
                return;
            }

            res.writeHead(200, {'Content-Type': 'application/json'})
            res.end(JSON.stringify(todo))

    }
    //delete existing todos
    else if(method === 'DELETE' && pathname === '/todos'){
            let id = Number(parseUrl.searchParams.get('id'));

            let todoindex = todos.findIndex(t => t.id == id);
            if(todoindex == -1){
                res.writeHead(404, {'Content-Type': 'application/json'})
                res.end(JSON.stringify({'error' : 'todo not found'}))
                return;
            }

            let removed = todos.splice(todoindex, 1)
            res.writeHead(200, {'Content-Type': 'application/json'});
            res.end(JSON.stringify({
                message: 'todo removed',
                removed: removed}))
            
    }
    //edit existing todos
    else if(method === 'PUT' && pathname === '/todos'){
        let id = Number(parseUrl.searchParams.get('id'));
        let findIndex = todos.findIndex(t => t.id == id);

        if(findIndex == -1){
            res.writeHead(404, {'Content-Type': 'text/plain'});
            res.end('todo not found')
            return;
        }
        let updatedData = '';
        req.on('data', chunk => {
            updatedData += chunk.toString();
        })


        req.on('end', ()=> {
            let parsedData = JSON.parse(updatedData);

            //replace entire todo
            todos[findIndex] = { 
                id: todos[findIndex].id,
                ...parsedData
            };
            res.writeHead(200, {'Content-Type': 'application/json'})
            res.end(JSON.stringify({message: "todo updated"}))
        })

    }
    //mark todo as done
    else if(method === 'PATCH' && pathname === '/todoDone'){
        let id = Number(parseUrl.searchParams.get('id'));

        let index = todos.findIndex(t => t.id == id);
        if(index === -1){
            res.writeHead(404, {'Content-Type': 'text/plain'});
            res.end('todo not found')
            return;
        }

        let data = '';
        req.on('data', chunk => {
            data += chunk.toString();
        })


        req.on('end', () => {
            let parsedData = JSON.parse(data);

            todos[index] = { ...todos[index], ...parsedData};
            res.writeHead(200, {'Content-Type': 'application/json'})
            res.end(JSON.stringify({message: "todo marked as Done"}))
        })
    }
    //if route does not exist return this
    else{
        res.writeHead(404, {'Content-Type': 'text/plain'});
        res.end("invalid path")
    }   
    
})

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});